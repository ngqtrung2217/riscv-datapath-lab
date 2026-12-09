/** Giá trị hiển thị, badge điều khiển và tập phần tử sáng theo từng lệnh. */

import type { Op } from "./isa";

export type ValueSource =
  | "pc"
  | "instruction"
  | "readData1"
  | "readData2"
  | "imm"
  | "aluResult"
  | "memAddress"
  | "memReadData"
  | "writeData"
  | "pcPlus4"
  | "branchTarget"
  | "nextPc"
  | "zero"
  | "pcsrc";

export interface ValueLabelSpec {
  id: string;
  x: number;
  y: number;
  anchor: "start" | "middle" | "end";
  source: ValueSource;
  wire: string;
}

export type ControlKey =
  | "branch"
  | "memRead"
  | "memToReg"
  | "aluOp"
  | "memWrite"
  | "aluSrc"
  | "regWrite"
  | "zero"
  | "pcsrc";

export interface ControlBadgeSpec {
  key: ControlKey;
  label: string;
  x: number;
  y: number;
}

export const VALUE_LABELS: ValueLabelSpec[] = [
  { id: "pc", x: 24, y: 444, anchor: "start", source: "pc", wire: "pc.spine" },
  { id: "instr", x: 155, y: 248, anchor: "start", source: "instruction", wire: "instr.opcode" },
  { id: "rd1", x: 648, y: 292, anchor: "start", source: "readData1", wire: "regs.rd1" },
  { id: "rd2", x: 648, y: 332, anchor: "start", source: "readData2", wire: "regs.rd2" },
  { id: "imm", x: 604, y: 646, anchor: "start", source: "imm", wire: "imm.alu" },
  { id: "immBranch", x: 604, y: 646, anchor: "start", source: "imm", wire: "imm.addsum" },
  { id: "alu", x: 800, y: 472, anchor: "end", source: "aluResult", wire: "alu.out.wb" },
  { id: "alubeq", x: 760, y: 455, anchor: "start", source: "aluResult", wire: "zero" },
  { id: "addr", x: 846, y: 296, anchor: "end", source: "memAddress", wire: "alu.out.addr" },
  { id: "memrd", x: 1024, y: 290, anchor: "start", source: "memReadData", wire: "dmem.rd" },
  { id: "wb", x: 700, y: 756, anchor: "start", source: "writeData", wire: "wb" },
  { id: "pc4", x: 262, y: 38, anchor: "start", source: "pcPlus4", wire: "add4.out" },
  { id: "target", x: 736, y: 86, anchor: "start", source: "branchTarget", wire: "addsum.out" },
  { id: "nextpc", x: 946, y: 60, anchor: "start", source: "nextPc", wire: "pc.muxout" },
  { id: "zeroval", x: 846, y: 232, anchor: "start", source: "zero", wire: "zero" },
  { id: "pcsrcval", x: 900, y: 214, anchor: "start", source: "pcsrc", wire: "and.out" },
];

export const CONTROL_BADGES: ControlBadgeSpec[] = [
  { key: "branch", label: "Branch", x: 556, y: 144 },
  { key: "regWrite", label: "RegWrite", x: 462, y: 240 },
  { key: "aluSrc", label: "ALUSrc", x: 722, y: 498 },
  { key: "aluOp", label: "ALUOp", x: 470, y: 548 },
  { key: "memRead", label: "MemRead", x: 760, y: 548 },
  { key: "memWrite", label: "MemWrite", x: 760, y: 574 },
  { key: "memToReg", label: "MemtoReg", x: 1064, y: 460 },
  { key: "zero", label: "Zero", x: 846, y: 226 },
  { key: "pcsrc", label: "PCSrc", x: 930, y: 210 },
];

const COMMON_BLOCKS = [
  "pc",
  "imem",
  "control",
  "regs",
  "alucontrol",
  "alu",
  "add4",
  "muxPc",
  "muxAluSrc",
];

const COMMON_WIRES = [
  "pc.spine",
  "pc.add4",
  "pc.muxout",
  "pc.imem",
  "add4.const",
  "add4.out",
  "instr.opcode",
  "instr.rs1",
  "regs.rd1",
  "alu.b",
  "alu.ctrl",
  "ctrl.trunk",
];

export const ACTIVE_BLOCKS: Record<Op, readonly string[]> = {
  lw: [...COMMON_BLOCKS, "immgen", "dmem", "muxMemToReg"],
  sw: [...COMMON_BLOCKS, "immgen", "dmem"],
  or: [...COMMON_BLOCKS, "muxMemToReg"],
  beq: [...COMMON_BLOCKS, "immgen", "addsum", "andGate"],
};

export const ACTIVE_WIRES: Record<Op, readonly string[]> = {
  lw: [
    ...COMMON_WIRES,
    "instr.rd",
    "instr.imm",
    "imm.alu",
    "alu.out.addr",
    "dmem.rd",
    "wb",
    "ctrl.regwrite",
    "ctrl.alusrc",
    "ctrl.aluop",
    "ctrl.memread",
    "ctrl.memtoreg",
  ],
  sw: [
    ...COMMON_WIRES,
    "instr.rs2",
    "instr.imm",
    "regs.rd2",
    "regs.rd2.dmem",
    "imm.alu",
    "alu.out.addr",
    "ctrl.alusrc",
    "ctrl.aluop",
    "ctrl.memwrite",
  ],
  or: [
    ...COMMON_WIRES,
    "instr.rs2",
    "instr.rd",
    "instr.aluc",
    "regs.rd2",
    "alu.out.wb",
    "wb",
    "ctrl.regwrite",
    "ctrl.aluop",
  ],
  beq: [
    ...COMMON_WIRES,
    "instr.rs2",
    "instr.imm",
    "regs.rd2",
    "imm.addsum",
    "pc.addsum",
    "addsum.out",
    "zero",
    "and.out",
    "ctrl.branch",
    "ctrl.aluop",
  ],
};
