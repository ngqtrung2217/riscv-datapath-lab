/**
 * Tập lệnh con của bài tập Chương 5: lw, sw, or, beq (RV32I).
 * Mọi hằng số mã hoá đều lấy theo bảng của môn IT3030 (P&H RISC-V).
 */

export type Op = "lw" | "sw" | "or" | "beq";
export type AluOp = "00" | "01" | "10";
export type AluControl = "0000" | "0001" | "0010" | "0110";
export type AluFunction = "and" | "or" | "add" | "sub";
export type InstructionFormat = "R" | "I" | "S" | "B";

export interface DecodedInstruction {
  op: Op;
  word: number;
  format: InstructionFormat;
  rd: number;
  rs1: number;
  rs2: number;
  funct3: number;
  funct7: number;
  imm: number;
  asm: string;
}

/* ------------------------------- hex/decimal ------------------------------ */

export function hex(n: number, digits = 8): string {
  return "0x" + (n >>> 0).toString(16).toUpperCase().padStart(digits, "0");
}

export function hexShort(n: number, digits = 8): string {
  return (n >>> 0).toString(16).toUpperCase().padStart(digits, "0");
}

export function bin(n: number, bits: number): string {
  return (n >>> 0).toString(2).padStart(bits, "0").slice(-bits);
}

export function signed(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

/** Mở rộng dấu một trường `bits` bit. */
export function signExtend(value: number, bits: number): number {
  const signBit = 1 << (bits - 1);
  if ((value & signBit) !== 0) {
    return (value | (-1 << bits)) | 0;
  }
  return value | 0;
}

/* --------------------------------- encoders -------------------------------- */

export const OPCODE = {
  lw: 0x03,
  sw: 0x23,
  rtype: 0x33,
  beq: 0x63,
} as const;

export const FUNCT3 = {
  lw: 0b010,
  sw: 0b010,
  or: 0b110,
  beq: 0b000,
} as const;

export function encodeI(
  imm: number,
  rs1: number,
  funct3: number,
  rd: number,
  opcode: number,
): number {
  return (
    (((imm & 0xfff) << 20) |
      (rs1 << 15) |
      (funct3 << 12) |
      (rd << 7) |
      opcode) >>>
    0
  );
}

export function encodeS(
  imm: number,
  rs2: number,
  rs1: number,
  funct3: number,
  opcode: number,
): number {
  const imm11_5 = (imm >> 5) & 0x7f;
  const imm4_0 = imm & 0x1f;
  return (
    ((imm11_5 << 25) |
      (rs2 << 20) |
      (rs1 << 15) |
      (funct3 << 12) |
      (imm4_0 << 7) |
      opcode) >>>
    0
  );
}

export function encodeR(
  funct7: number,
  rs2: number,
  rs1: number,
  funct3: number,
  rd: number,
  opcode: number,
): number {
  return (
    ((funct7 << 25) |
      (rs2 << 20) |
      (rs1 << 15) |
      (funct3 << 12) |
      (rd << 7) |
      opcode) >>>
    0
  );
}

export function encodeB(
  imm: number,
  rs2: number,
  rs1: number,
  funct3: number,
  opcode: number,
): number {
  const imm12 = (imm >> 12) & 1;
  const imm10_5 = (imm >> 5) & 0x3f;
  const imm4_1 = (imm >> 1) & 0xf;
  const imm11 = (imm >> 11) & 1;
  return (
    ((imm12 << 31) |
      (imm10_5 << 25) |
      (rs2 << 20) |
      (rs1 << 15) |
      (funct3 << 12) |
      (imm4_1 << 8) |
      (imm11 << 7) |
      opcode) >>>
    0
  );
}

/* --------------------------------- decoders -------------------------------- */

function decodeBImm(word: number): number {
  const raw =
    ((word >>> 31) << 12) |
    (((word >>> 25) & 0x3f) << 5) |
    (((word >>> 8) & 0xf) << 1) |
    (((word >>> 7) & 1) << 11);
  return signExtend(raw, 13);
}

export function decode(word: number): DecodedInstruction | null {
  const w = word >>> 0;
  const opcode = w & 0x7f;
  const rd = (w >>> 7) & 0x1f;
  const funct3 = (w >>> 12) & 0x7;
  const rs1 = (w >>> 15) & 0x1f;
  const rs2 = (w >>> 20) & 0x1f;
  const funct7 = (w >>> 25) & 0x7f;

  if (opcode === OPCODE.lw && funct3 === FUNCT3.lw) {
    const imm = signExtend((w >>> 20) & 0xfff, 12);
    return {
      op: "lw",
      word: w,
      format: "I",
      rd,
      rs1,
      rs2,
      funct3,
      funct7,
      imm,
      asm: `lw x${rd}, ${imm}(x${rs1})`,
    };
  }

  if (opcode === OPCODE.sw && funct3 === FUNCT3.sw) {
    const imm = signExtend(
      (((w >>> 25) & 0x7f) << 5) | ((w >>> 7) & 0x1f),
      12,
    );
    return {
      op: "sw",
      word: w,
      format: "S",
      rd,
      rs1,
      rs2,
      funct3,
      funct7,
      imm,
      asm: `sw x${rs2}, ${imm}(x${rs1})`,
    };
  }

  if (opcode === OPCODE.rtype && funct3 === FUNCT3.or && funct7 === 0) {
    return {
      op: "or",
      word: w,
      format: "R",
      rd,
      rs1,
      rs2,
      funct3,
      funct7,
      imm: 0,
      asm: `or x${rd}, x${rs1}, x${rs2}`,
    };
  }

  if (opcode === OPCODE.beq && funct3 === FUNCT3.beq) {
    const imm = decodeBImm(w);
    return {
      op: "beq",
      word: w,
      format: "B",
      rd,
      rs1,
      rs2,
      funct3,
      funct7,
      imm,
      asm: `beq x${rs1}, x${rs2}, ${imm}`,
    };
  }

  return null;
}

/* ------------------------------- bit fields -------------------------------- */

export type FieldTone =
  | "opcode"
  | "rd"
  | "rs1"
  | "rs2"
  | "funct3"
  | "funct7"
  | "imm";

export interface BitField {
  id: string;
  label: string;
  bits: number;
  binary: string;
  value: string;
  tone: FieldTone;
}

export const FIELD_TONE_LABEL: Record<FieldTone, string> = {
  opcode: "opcode",
  rd: "rd",
  rs1: "rs1",
  rs2: "rs2",
  funct3: "funct3",
  funct7: "funct7",
  imm: "imm",
};

function field(
  id: string,
  label: string,
  bits: number,
  raw: number,
  value: string,
  tone: FieldTone,
): BitField {
  return { id, label, bits, binary: bin(raw, bits), value, tone };
}

function funct3Meaning(op: Op): string {
  switch (op) {
    case "lw":
      return "010 = word";
    case "sw":
      return "010 = word";
    case "beq":
      return "000 = beq";
    case "or":
      return "110 = OR";
  }
}

/** Trả về các trường thep đúng thứ tự bit từ trái sang phải của lệnh 32 bit. */
export function bitFields(decoded: DecodedInstruction): BitField[] {
  const w = decoded.word;
  const opcode = w & 0x7f;
  const opcodeField = field(
    "opcode",
    "opcode [6-0]",
    7,
    opcode,
    `${bin(opcode, 7)} = 0x${opcode.toString(16).toUpperCase().padStart(2, "0")}`,
    "opcode",
  );

  if (decoded.format === "R") {
    return [
      field("funct7", "funct7 [31-25]", 7, (w >>> 25) & 0x7f, `${bin(decoded.funct7, 7)} = 0`, "funct7"),
      field("rs2", "rs2 [24-20]", 5, decoded.rs2, `x${decoded.rs2} (${decoded.rs2})`, "rs2"),
      field("rs1", "rs1 [19-15]", 5, decoded.rs1, `x${decoded.rs1} (${decoded.rs1})`, "rs1"),
      field("funct3", "funct3 [14-12]", 3, decoded.funct3, funct3Meaning(decoded.op), "funct3"),
      field("rd", "rd [11-7]", 5, decoded.rd, `x${decoded.rd} (${decoded.rd})`, "rd"),
      opcodeField,
    ];
  }

  if (decoded.format === "I") {
    const raw = (w >>> 20) & 0xfff;
    return [
      field(
        "imm",
        "imm[11:0]",
        12,
        raw,
        `${decoded.imm} (${hex(decoded.imm)})`,
        "imm",
      ),
      field("rs1", "rs1 [19-15]", 5, decoded.rs1, `x${decoded.rs1} (${decoded.rs1})`, "rs1"),
      field("funct3", "funct3 [14-12]", 3, decoded.funct3, funct3Meaning(decoded.op), "funct3"),
      field("rd", "rd [11-7]", 5, decoded.rd, `x${decoded.rd} (${decoded.rd})`, "rd"),
      opcodeField,
    ];
  }

  if (decoded.format === "S") {
    return [
      field("immHi", "imm[11:5]", 7, (w >>> 25) & 0x7f, "", "imm"),
      field("rs2", "rs2 [24-20]", 5, decoded.rs2, `x${decoded.rs2} (${decoded.rs2})`, "rs2"),
      field("rs1", "rs1 [19-15]", 5, decoded.rs1, `x${decoded.rs1} (${decoded.rs1})`, "rs1"),
      field("funct3", "funct3 [14-12]", 3, decoded.funct3, funct3Meaning(decoded.op), "funct3"),
      field("immLo", "imm[4:0]", 5, (w >>> 7) & 0x1f, "", "imm"),
      opcodeField,
    ];
  }

  return [
    field("imm12", "imm[12]", 1, (w >>> 31) & 1, "", "imm"),
    field("imm10_5", "imm[10:5]", 6, (w >>> 25) & 0x3f, "", "imm"),
    field("rs2", "rs2 [24-20]", 5, decoded.rs2, `x${decoded.rs2} (${decoded.rs2})`, "rs2"),
    field("rs1", "rs1 [19-15]", 5, decoded.rs1, `x${decoded.rs1} (${decoded.rs1})`, "rs1"),
    field("funct3", "funct3 [14-12]", 3, decoded.funct3, funct3Meaning(decoded.op), "funct3"),
    field("imm4_1", "imm[4:1]", 4, (w >>> 8) & 0xf, "", "imm"),
    field("imm11", "imm[11]", 1, (w >>> 7) & 1, "", "imm"),
    opcodeField,
  ];
}
