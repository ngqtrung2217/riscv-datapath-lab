/**
 * Mô phỏng datapath đơn chu kỳ RISC-V 32-bit cho 4 lệnh của bài tập Chương 5.
 * Mỗi lần gọi executeStep() tương ứng đúng một chu kỳ (một lệnh).
 */

import {
  decode,
  hex,
  type AluControl,
  type AluFunction,
  type AluOp,
  type DecodedInstruction,
  type Op,
} from "./isa";
import {
  DEFAULT_SEED,
  INSTRUCTION_MEMORY,
  PROGRAM,
  PROGRAM_START,
  type Seed,
} from "./program";

export const MAX_STEPS = 120;

export interface CpuState {
  pc: number;
  regs: number[];
  mem: Map<number, number>;
  cycles: number;
}

export interface ControlSignals {
  regWrite: 0 | 1;
  memRead: 0 | 1;
  memWrite: 0 | 1;
  /** X = không xét (don't care) khi RegWrite = 0. */
  memToReg: 0 | 1 | "X";
  aluSrc: 0 | 1;
  branch: 0 | 1;
  aluOp: AluOp;
  aluControl: AluControl;
  aluFunction: AluFunction;
}

/** Bảng điều khiển đúng quy ước slide Chương 5 (P&H RISC-V, RV32). */
export const CONTROL: Record<Op, ControlSignals> = {
  lw: {
    regWrite: 1,
    memRead: 1,
    memWrite: 0,
    memToReg: 1,
    aluSrc: 1,
    branch: 0,
    aluOp: "00",
    aluControl: "0010",
    aluFunction: "add",
  },
  sw: {
    regWrite: 0,
    memRead: 0,
    memWrite: 1,
    memToReg: "X",
    aluSrc: 1,
    branch: 0,
    aluOp: "00",
    aluControl: "0010",
    aluFunction: "add",
  },
  or: {
    regWrite: 1,
    memRead: 0,
    memWrite: 0,
    memToReg: 0,
    aluSrc: 0,
    branch: 0,
    aluOp: "10",
    aluControl: "0001",
    aluFunction: "or",
  },
  beq: {
    regWrite: 0,
    memRead: 0,
    memWrite: 0,
    memToReg: "X",
    aluSrc: 0,
    branch: 1,
    aluOp: "01",
    aluControl: "0110",
    aluFunction: "sub",
  },
};

export interface StepValues {
  pc: number;
  instructionWord: number;
  rs1: number;
  rs2: number;
  rd: number;
  readData1: number;
  readData2: number;
  imm: number;
  aluInA: number;
  aluInB: number;
  aluResult: number;
  zero: 0 | 1;
  memAddress: number;
  memReadData: number | null;
  memWriteData: number;
  writeReg: number;
  writeData: number | null;
  pcPlus4: number;
  branchTarget: number;
  pcsrc: 0 | 1;
  nextPc: number;
}

export interface StepTrace {
  /** Số thứ tự chu kỳ, bắt đầu từ 1. */
  step: number;
  /** Vòng lặp thứ mấy (1-based); mỗi vòng là 4 lệnh. */
  iteration: number;
  decoded: DecodedInstruction;
  control: ControlSignals;
  values: StepValues;
  writes: {
    reg: { index: number; value: number } | null;
    mem: { address: number; value: number } | null;
  };
  stateBefore: CpuState;
  stateAfter: CpuState;
  narration: string[];
}

export function createInitialState(seed: Seed = DEFAULT_SEED): CpuState {
  const regs = new Array<number>(32).fill(0);
  regs[5] = seed.x5 >>> 0;
  regs[9] = seed.x9 >>> 0;

  const mem = new Map<number, number>();
  // Đề cho: word tại địa chỉ [x9 - 4] = 12 (mặc định 0x10012000).
  mem.set((seed.x9 - 4) >>> 0, seed.memWord >>> 0);

  return { pc: PROGRAM_START, regs, mem, cycles: 0 };
}

export function aluCompute(
  fn: AluFunction,
  a: number,
  b: number,
): number {
  switch (fn) {
    case "add":
      return (a + b) >>> 0;
    case "sub":
      return (a - b) >>> 0;
    case "and":
      return (a & b) >>> 0;
    case "or":
      return (a | b) >>> 0;
  }
}

function buildNarration(
  decoded: DecodedInstruction,
  control: ControlSignals,
  v: StepValues,
): string[] {
  const lines: string[] = [];
  lines.push(
    `PC = ${hex(v.pc)} → Instruction memory đọc lệnh ${hex(v.instructionWord)} : ${decoded.asm}`,
  );

  if (decoded.op === "lw") {
    lines.push(
      `Registers: rs1 = x${v.rs1} → Read data 1 = ${hex(v.readData1)}` +
        ` (trường rs2 = x${v.rs2} không dùng cho lw)`,
    );
    lines.push(`Imm Gen: imm = ${v.imm} → ${hex(v.imm)} (mở rộng dấu 12 → 32 bit)`);
    lines.push(
      `ALUSrc = 1 → ALU B = imm; ALU add: ${hex(v.aluInA)} + ${hex(v.imm)} = ${hex(v.aluResult)} (địa chỉ dữ liệu)`,
    );
    lines.push(
      `MemRead = 1 → Data memory[${hex(v.memAddress)}] = ${hex(v.memReadData ?? 0)}`,
    );
    lines.push(
      `MemtoReg = 1, RegWrite = 1 → x${v.writeReg} ← ${hex(v.writeData ?? 0)}`,
    );
  } else if (decoded.op === "sw") {
    lines.push(
      `Registers: rs1 = x${v.rs1} → Read data 1 = ${hex(v.readData1)}; ` +
        `rs2 = x${v.rs2} → Read data 2 = ${hex(v.readData2)}`,
    );
    lines.push(`Imm Gen: imm = ${v.imm} → ${hex(v.imm)}`);
    lines.push(
      `ALUSrc = 1 → ALU add: ${hex(v.aluInA)} + ${hex(v.imm)} = ${hex(v.aluResult)} (địa chỉ ghi)`,
    );
    lines.push(
      `MemWrite = 1 → Data memory[${hex(v.memAddress)}] ← ${hex(v.memWriteData)} (Read data 2 đi thẳng, không qua ALU)`,
    );
    lines.push(`RegWrite = 0 → không ghi thanh ghi`);
  } else if (decoded.op === "or") {
    lines.push(
      `Registers: rs1 = x${v.rs1} → ${hex(v.readData1)}; rs2 = x${v.rs2} → ${hex(v.readData2)}`,
    );
    lines.push(
      `ALUSrc = 0 → ALU B = Read data 2; ALUOp = 10, funct3 = 110, funct7[5] = 0 → ALU control = 0001 (OR)`,
    );
    lines.push(
      `ALU: ${hex(v.aluInA)} OR ${hex(v.aluInB)} = ${hex(v.aluResult)}`,
    );
    lines.push(
      `MemtoReg = 0, RegWrite = 1 → x${v.writeReg} ← ${hex(v.writeData ?? 0)}`,
    );
  } else {
    lines.push(
      `Registers: rs1 = x${v.rs1} → ${hex(v.readData1)}; rs2 = x${v.rs2} → ${hex(v.readData2)}`,
    );
    lines.push(
      `ALUSrc = 0; ALUOp = 01 → ALU control = 0110 (Sub): ${hex(v.aluInA)} − ${hex(v.aluInB)} = 0 → Zero = ${v.zero}`,
    );
    lines.push(
      `Imm Gen = ${v.imm} (${hex(v.imm)}); branch adder: PC + imm = ${hex(v.branchTarget)}`,
    );
    lines.push(
      `Branch = 1, Zero = ${v.zero} → PCSrc = ${v.pcsrc}`,
    );
    lines.push(
      v.pcsrc === 1
        ? `PC ← ${hex(v.nextPc)} (nhảy về ${PROGRAM[0].label ?? "L1"}) — beq x4, x4 luôn đúng nên chương trình lặp vô hạn.`
        : `PC ← ${hex(v.nextPc)} (không nhảy)`,
    );
  }

  if (decoded.op !== "beq") {
    lines.push(
      `Branch = ${control.branch}, Zero = ${v.zero} → PCSrc = 0 → PC ← PC + 4 = ${hex(v.nextPc)}`,
    );
  }

  return lines;
}

/**
 * Thực hiện một chu kỳ. Trả về null nếu PC trỏ ra ngoài instruction memory.
 */
export function executeStep(state: CpuState): StepTrace | null {
  const word = INSTRUCTION_MEMORY.get(state.pc);
  if (word === undefined) return null;

  const decoded = decode(word);
  if (!decoded) return null;

  const control = CONTROL[decoded.op];

  const readData1 = state.regs[decoded.rs1] >>> 0;
  const readData2 = state.regs[decoded.rs2] >>> 0;

  const aluInA = readData1;
  const aluInB = control.aluSrc === 1 ? decoded.imm >>> 0 : readData2;
  const aluResult = aluCompute(control.aluFunction, aluInA, aluInB);
  const zero: 0 | 1 = aluResult === 0 ? 1 : 0;

  const pcPlus4 = (state.pc + 4) >>> 0;
  const branchTarget = (state.pc + decoded.imm) >>> 0;
  const pcsrc: 0 | 1 = control.branch === 1 && zero === 1 ? 1 : 0;
  const nextPc = pcsrc === 1 ? branchTarget : pcPlus4;

  const memAddress = aluResult;
  const memReadData =
    control.memRead === 1 ? (state.mem.get(memAddress) ?? 0) >>> 0 : null;
  const memWriteData = readData2;

  const writeData =
    control.regWrite === 1
      ? control.memToReg === 1
        ? (memReadData ?? 0) >>> 0
        : aluResult
      : null;

  const values: StepValues = {
    pc: state.pc,
    instructionWord: word >>> 0,
    rs1: decoded.rs1,
    rs2: decoded.rs2,
    rd: decoded.rd,
    readData1,
    readData2,
    imm: decoded.imm,
    aluInA,
    aluInB,
    aluResult,
    zero,
    memAddress,
    memReadData,
    memWriteData,
    writeReg: decoded.rd,
    writeData,
    pcPlus4,
    branchTarget,
    pcsrc,
    nextPc,
  };

  const regsAfter = state.regs.slice();
  let regWrite: StepTrace["writes"]["reg"] = null;
  if (control.regWrite === 1 && decoded.rd !== 0 && writeData !== null) {
    regsAfter[decoded.rd] = writeData >>> 0;
    regWrite = { index: decoded.rd, value: writeData >>> 0 };
  }

  const memAfter = new Map(state.mem);
  let memWrite: StepTrace["writes"]["mem"] = null;
  if (control.memWrite === 1) {
    memAfter.set(memAddress, memWriteData >>> 0);
    memWrite = { address: memAddress, value: memWriteData >>> 0 };
  }

  const stateAfter: CpuState = {
    pc: nextPc,
    regs: regsAfter,
    mem: memAfter,
    cycles: state.cycles + 1,
  };

  return {
    step: state.cycles + 1,
    iteration: Math.floor(state.cycles / PROGRAM.length) + 1,
    decoded,
    control,
    values,
    writes: { reg: regWrite, mem: memWrite },
    stateBefore: state,
    stateAfter,
    narration: buildNarration(decoded, control, values),
  };
}

/** Chạy liên tiếp n chu kỳ (tiện cho test). */
export function runSteps(initial: CpuState, n: number): StepTrace[] {
  const traces: StepTrace[] = [];
  let state = initial;
  for (let i = 0; i < n; i += 1) {
    const trace = executeStep(state);
    if (!trace) break;
    traces.push(trace);
    state = trace.stateAfter;
  }
  return traces;
}
