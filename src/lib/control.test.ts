import { describe, expect, it } from "vitest";
import { CONTROL } from "./simulator";

/**
 * Đối chiếu bảng điều khiển với slide Chương 5:
 * Branch, MemRead, MemtoReg, ALUOp, MemWrite, ALUSrc, RegWrite;
 * ALUOp 2 bit; ALU control 4 bit (0000 AND, 0001 OR, 0010 add, 0110 sub).
 */
describe("bảng tín hiệu điều khiển", () => {
  it("lw", () => {
    expect(CONTROL.lw).toEqual({
      regWrite: 1,
      memRead: 1,
      memWrite: 0,
      memToReg: 1,
      aluSrc: 1,
      branch: 0,
      aluOp: "00",
      aluControl: "0010",
      aluFunction: "add",
    });
  });

  it("sw", () => {
    expect(CONTROL.sw).toEqual({
      regWrite: 0,
      memRead: 0,
      memWrite: 1,
      memToReg: "X",
      aluSrc: 1,
      branch: 0,
      aluOp: "00",
      aluControl: "0010",
      aluFunction: "add",
    });
  });

  it("or", () => {
    expect(CONTROL.or).toEqual({
      regWrite: 1,
      memRead: 0,
      memWrite: 0,
      memToReg: 0,
      aluSrc: 0,
      branch: 0,
      aluOp: "10",
      aluControl: "0001",
      aluFunction: "or",
    });
  });

  it("beq", () => {
    expect(CONTROL.beq).toEqual({
      regWrite: 0,
      memRead: 0,
      memWrite: 0,
      memToReg: "X",
      aluSrc: 0,
      branch: 1,
      aluOp: "01",
      aluControl: "0110",
      aluFunction: "sub",
    });
  });
});
