import { describe, expect, it } from "vitest";
import {
  OPCODE,
  bitFields,
  decode,
  encodeB,
  encodeI,
  encodeR,
  encodeS,
  hex,
  signExtend,
} from "./isa";
import { PROGRAM } from "./program";

const lwWord = encodeI(-4, 9, 0b010, 6, OPCODE.lw);
const swWord = encodeS(8, 6, 9, 0b010, OPCODE.sw);
const orWord = encodeR(0, 6, 5, 0b110, 4, OPCODE.rtype);
const beqWord = encodeB(-12, 4, 4, 0b000, OPCODE.beq);

describe("mã hoá 4 lệnh của đề", () => {
  it("lw x6, -4(x9)", () => {
    expect(hex(lwWord)).toBe("0xFFC4A303");
    expect(lwWord).toBe(PROGRAM[0].word);
  });

  it("sw x6, 8(x9)", () => {
    expect(hex(swWord)).toBe("0x0064A423");
    expect(swWord).toBe(PROGRAM[1].word);
  });

  it("or x4, x5, x6", () => {
    expect(hex(orWord)).toBe("0x0062E233");
    expect(orWord).toBe(PROGRAM[2].word);
  });

  it("beq x4, x4, L1 (offset -12)", () => {
    expect(hex(beqWord)).toBe("0xFE420AE3");
    expect(beqWord).toBe(PROGRAM[3].word);
  });
});

describe("giải mã", () => {
  it("lw", () => {
    expect(decode(lwWord)).toMatchObject({
      op: "lw",
      format: "I",
      rd: 6,
      rs1: 9,
      imm: -4,
    });
  });

  it("sw", () => {
    expect(decode(swWord)).toMatchObject({
      op: "sw",
      format: "S",
      rs1: 9,
      rs2: 6,
      imm: 8,
    });
  });

  it("or", () => {
    expect(decode(orWord)).toMatchObject({
      op: "or",
      format: "R",
      rd: 4,
      rs1: 5,
      rs2: 6,
      funct3: 0b110,
    });
  });

  it("beq có immediate -12", () => {
    expect(decode(beqWord)).toMatchObject({
      op: "beq",
      format: "B",
      rs1: 4,
      rs2: 4,
      imm: -12,
    });
  });
});

describe("bit fields", () => {
  it("tổng số bit của mọi trường = 32", () => {
    for (const word of [lwWord, swWord, orWord, beqWord]) {
      const decoded = decode(word);
      expect(decoded).not.toBeNull();
      const fields = bitFields(decoded!);
      expect(fields.reduce((sum, f) => sum + f.bits, 0)).toBe(32);
      expect(fields.map((f) => f.binary).join("")).toBe(
        (word >>> 0).toString(2).padStart(32, "0"),
      );
    }
  });

  it("beq tách đúng các mảnh immediate", () => {
    const fields = bitFields(decode(beqWord)!);
    const byId = Object.fromEntries(fields.map((f) => [f.id, f]));
    expect(byId.imm12.binary).toBe("1");
    expect(byId.imm10_5.binary).toBe("111111");
    expect(byId.imm4_1.binary).toBe("1010");
    expect(byId.imm11.binary).toBe("1");
  });
});

describe("signExtend", () => {
  it("mở rộng số âm", () => {
    expect(signExtend(0xffc, 12)).toBe(-4);
    expect(signExtend(0xff4, 12)).toBe(-12);
  });
});
