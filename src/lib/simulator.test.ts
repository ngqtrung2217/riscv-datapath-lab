import { describe, expect, it } from "vitest";
import { DEFAULT_SEED } from "./program";
import { createInitialState, runSteps } from "./simulator";

describe("datapath 4 chu kỳ đầu (đúng đáp án bài tập)", () => {
  const traces = runSteps(createInitialState(), 4);

  it("chạy đủ 4 lệnh", () => {
    expect(traces).toHaveLength(4);
    expect(traces.map((t) => t.decoded.op)).toEqual([
      "lw",
      "sw",
      "or",
      "beq",
    ]);
    expect(traces.map((t) => t.values.pc)).toEqual([
      0x00401000, 0x00401004, 0x00401008, 0x0040100c,
    ]);
  });

  it("chu kỳ 1 — lw: x6 ← 12", () => {
    const t = traces[0];
    expect(t.control).toMatchObject({
      regWrite: 1,
      memRead: 1,
      memWrite: 0,
      memToReg: 1,
      aluSrc: 1,
      aluOp: "00",
    });
    expect(t.values.readData1).toBe(0x10012004);
    expect(t.values.aluResult).toBe(0x10012000);
    expect(t.values.memReadData).toBe(12);
    expect(t.writes.reg).toEqual({ index: 6, value: 12 });
    expect(t.values.nextPc).toBe(0x00401004);
    expect(t.stateAfter.regs[6]).toBe(12);
  });

  it("chu kỳ 2 — sw: Mem[0x1001200C] ← 12", () => {
    const t = traces[1];
    expect(t.values.readData2).toBe(12);
    expect(t.values.aluResult).toBe(0x1001200c);
    expect(t.writes.mem).toEqual({ address: 0x1001200c, value: 12 });
    expect(t.writes.reg).toBeNull();
    expect(t.stateAfter.mem.get(0x1001200c)).toBe(12);
    expect(t.values.nextPc).toBe(0x00401008);
  });

  it("chu kỳ 3 — or: 6 | 12 = 14", () => {
    const t = traces[2];
    expect(t.control).toMatchObject({
      aluOp: "10",
      aluControl: "0001",
      aluSrc: 0,
      regWrite: 1,
    });
    expect(t.values.readData1).toBe(6);
    expect(t.values.readData2).toBe(12);
    expect(t.values.aluResult).toBe(14);
    expect(t.writes.reg).toEqual({ index: 4, value: 14 });
    expect(t.values.nextPc).toBe(0x0040100c);
  });

  it("chu kỳ 4 — beq x4,x4: luôn nhảy về L1", () => {
    const t = traces[3];
    expect(t.control).toMatchObject({
      branch: 1,
      aluOp: "01",
      aluControl: "0110",
      regWrite: 0,
    });
    expect(t.values.aluResult).toBe(0);
    expect(t.values.zero).toBe(1);
    expect(t.values.branchTarget).toBe(0x00401000);
    expect(t.values.pcsrc).toBe(1);
    expect(t.values.nextPc).toBe(0x00401000);
    expect(t.stateAfter.pc).toBe(0x00401000);
  });
});

describe("vòng lặp vô hạn", () => {
  it("chu kỳ 5 chạy lại lw và giữ nguyên kết quả", () => {
    const traces = runSteps(createInitialState(), 8);
    expect(traces[4].decoded.op).toBe("lw");
    expect(traces[4].values.pc).toBe(0x00401000);
    expect(traces[4].iteration).toBe(2);
    expect(traces[4].stateAfter.regs[6]).toBe(12);
    expect(traces[7].values.pcsrc).toBe(1);
  });
});

describe("sửa dữ liệu đầu vào", () => {
  it("Mem[x9-4] = 0 → x6 = 0 và or = 6 | 0 = 6", () => {
    const traces = runSteps(
      createInitialState({ ...DEFAULT_SEED, memWord: 0 }),
      3,
    );
    expect(traces[0].values.memReadData).toBe(0);
    expect(traces[0].writes.reg).toEqual({ index: 6, value: 0 });
    expect(traces[2].values.aluResult).toBe(6);
  });

  it("x5 = 0 → or = 0 | 12 = 12", () => {
    const traces = runSteps(
      createInitialState({ ...DEFAULT_SEED, x5: 0 }),
      3,
    );
    expect(traces[2].values.aluResult).toBe(12);
  });

  it("x9 đổi địa chỉ → lw/sw dùng địa chỉ mới", () => {
    const x9 = 0x20000004;
    const traces = runSteps(
      createInitialState({ x5: 6, x9, memWord: 99 }),
      2,
    );
    expect(traces[0].values.aluResult).toBe(0x20000000);
    expect(traces[0].values.memReadData).toBe(99);
    expect(traces[1].values.aluResult).toBe(0x2000000c);
  });
});
