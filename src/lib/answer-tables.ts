/** Bảng đáp án tĩnh cho đúng đề bài Chương 5 (đối chiếu lời giải mẫu). */

import { bin, decode, type Op } from "./isa";
import { PROGRAM } from "./program";
import { CONTROL, type ControlSignals } from "./simulator";

export interface AnswerRow {
  key: string;
  label: string;
  values: string[];
}

const DECODED = PROGRAM.map((item) => decode(item.word)!);
export const ANSWER_OPS: Op[] = DECODED.map((d) => d.op);
export const ANSWER_HEADERS = PROGRAM.map((item) => item.asm);

export const ANSWER_NOTE =
  "X = không xét. Bộ nhớ chỉ hiệu lực khi MemRead/MemWrite = 1.";

function controlValue(op: Op, key: keyof ControlSignals): string {
  return String(CONTROL[op][key]);
}

export const CONTROL_ROWS: AnswerRow[] = [
  {
    key: "opcode",
    label: "Instruction [6-0] (opcode)",
    values: DECODED.map((d) => bin(d.word & 0x7f, 7)),
  },
  {
    key: "branch",
    label: "Branch",
    values: ANSWER_OPS.map((op) => controlValue(op, "branch")),
  },
  {
    key: "memRead",
    label: "MemRead",
    values: ANSWER_OPS.map((op) => controlValue(op, "memRead")),
  },
  {
    key: "memToReg",
    label: "MemtoReg",
    values: ANSWER_OPS.map((op) => controlValue(op, "memToReg")),
  },
  {
    key: "aluOp",
    label: "ALUOp [1:0]",
    values: ANSWER_OPS.map((op) => controlValue(op, "aluOp")),
  },
  {
    key: "memWrite",
    label: "MemWrite",
    values: ANSWER_OPS.map((op) => controlValue(op, "memWrite")),
  },
  {
    key: "aluSrc",
    label: "ALUSrc",
    values: ANSWER_OPS.map((op) => controlValue(op, "aluSrc")),
  },
  {
    key: "regWrite",
    label: "RegWrite",
    values: ANSWER_OPS.map((op) => controlValue(op, "regWrite")),
  },
  {
    key: "aluInput",
    label: "Instruction [30,14-12]",
    values: DECODED.map((d) => {
      const bit30 = (d.word >>> 30) & 1;
      const funct3 = bin(d.funct3, 3);
      return d.op === "or"
        ? `${bit30},${funct3}`
        : `${bit30},${funct3} (X,${funct3})`;
    }),
  },
  {
    key: "aluControl",
    label: "ALU control (4-bit)",
    values: ANSWER_OPS.map(
      (op) =>
        `${CONTROL[op].aluControl} (${CONTROL[op].aluFunction.toUpperCase()})`,
    ),
  },
  {
    key: "zero",
    label: "Zero (cờ đầu ra ALU)",
    values: ["0", "0", "0", "1"],
  },
  {
    key: "pcsrc",
    label: "PCSrc (Branch AND Zero)",
    values: ["0", "0", "0", "1"],
  },
];

export const DATAPATH_ROWS: AnswerRow[] = [
  {
    key: "pc",
    label: "PC (Read address)",
    values: ["0x00401000", "0x00401004", "0x00401008", "0x0040100C"],
  },
  {
    key: "pc4",
    label: "Add (PC + 4)",
    values: ["0x00401004", "0x00401008", "0x0040100C", "0x00401010"],
  },
  {
    key: "instr",
    label: "Instruction [31-0]",
    values: ["0xFFC4A303", "0x0064A423", "0x0062E233", "0xFE420AE3"],
  },
  {
    key: "rs1",
    label: "Read register 1 (Inst [19-15])",
    values: ["01001 (x9)", "01001 (x9)", "00101 (x5)", "00100 (x4)"],
  },
  {
    key: "rs2",
    label: "Read register 2 (Inst [24-20])",
    values: ["11100 (x28)", "00110 (x6)", "00110 (x6)", "00100 (x4)"],
  },
  {
    key: "rd",
    label: "Write register (Inst [11-7])",
    values: ["00110 (x6)", "01000 (x8 - X)", "00100 (x4)", "10101 (x21 - X)"],
  },
  {
    key: "rd1",
    label: "Read data 1",
    values: [
      "0x10012004",
      "0x10012004",
      "6 (0x00000006)",
      "14 (0x0000000E)",
    ],
  },
  {
    key: "rd2",
    label: "Read data 2",
    values: [
      "Không xác định (X)",
      "12 (0x0000000C)",
      "12 (0x0000000C)",
      "14 (0x0000000E)",
    ],
  },
  {
    key: "imm",
    label: "Imm Gen (đầu ra mở rộng dấu)",
    values: [
      "-4 (0xFFFFFFFC)",
      "8 (0x00000008)",
      "Không xét (X)",
      "-12 (0xFFFFFFF4)",
    ],
  },
  {
    key: "addsum",
    label: "Add Sum (địa chỉ đích nhánh)",
    values: ["0x00400FFC", "0x0040100C", "Không xét (X)", "0x00401000"],
  },
  {
    key: "aluSrc",
    label: "Đầu ra Mux ALUSrc (vào ALU)",
    values: [
      "-4 (0xFFFFFFFC)",
      "8 (0x00000008)",
      "12 (0x0000000C)",
      "14 (0x0000000E)",
    ],
  },
  {
    key: "alu",
    label: "ALU result",
    values: [
      "0x10012000",
      "0x1001200C",
      "14 (0x0000000E)",
      "0 (0x00000000)",
    ],
  },
  {
    key: "memAddr",
    label: "Data memory: Address",
    values: [
      "0x10012000",
      "0x1001200C",
      "0x0000000E (không hiệu lực)",
      "0x00000000 (không hiệu lực)",
    ],
  },
  {
    key: "memWrite",
    label: "Data memory: Write data",
    values: [
      "Không xác định (không ghi)",
      "12 (0x0000000C)",
      "12 (không ghi)",
      "14 (không ghi)",
    ],
  },
  {
    key: "memRead",
    label: "Data memory: Read data",
    values: [
      "12 (0x0000000C)",
      "Không xét (X)",
      "Không xét (X)",
      "Không xét (X)",
    ],
  },
  {
    key: "writeData",
    label: "Registers: Write data (Mux MemtoReg)",
    values: [
      "12 (0x0000000C)",
      "Không xét (không ghi)",
      "14 (0x0000000E)",
      "Không xét (không ghi)",
    ],
  },
  {
    key: "nextPc",
    label: "PC kế tiếp (đầu ra Mux PCSrc)",
    values: ["0x00401004", "0x00401008", "0x0040100C", "0x00401000"],
  },
];
