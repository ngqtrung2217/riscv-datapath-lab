/** Chương trình cố định của bài tập Chương 5. */

export const PROGRAM_START = 0x00401000;

export interface ProgramItem {
  address: number;
  label?: string;
  asm: string;
  word: number;
}

export const PROGRAM: ProgramItem[] = [
  {
    address: 0x00401000,
    label: "L1",
    asm: "lw x6, -4(x9)",
    word: 0xffc4a303,
  },
  {
    address: 0x00401004,
    asm: "sw x6, 8(x9)",
    word: 0x0064a423,
  },
  {
    address: 0x00401008,
    asm: "or x4, x5, x6",
    word: 0x0062e233,
  },
  {
    address: 0x0040100c,
    asm: "beq x4, x4, L1",
    word: 0xfe420ae3,
  },
];

export const PROGRAM_END = PROGRAM[PROGRAM.length - 1].address + 4;

export const INSTRUCTION_MEMORY: ReadonlyMap<number, number> = new Map(
  PROGRAM.map((item) => [item.address, item.word]),
);

/** Giá trị khởi tạo cho các ô "dữ liệu" của bài tập. */
export interface Seed {
  /** x5 = 6 theo đề. */
  x5: number;
  /** x9 = 0x10012004 theo đề. */
  x9: number;
  /** Word mà lệnh lw đọc, tức Mem[x9 - 4]; đề cho 12. */
  memWord: number;
}

export const DEFAULT_SEED: Seed = {
  x5: 6,
  x9: 0x10012004,
  memWord: 12,
};

export function lwAddress(x9: number): number {
  return (x9 - 4) >>> 0;
}

export function swAddress(x9: number): number {
  return (x9 + 8) >>> 0;
}

/** Tên ABI của 32 thanh ghi RISC-V (hiển thị kèm xN cho dễ đọc). */
export const REG_ABI: readonly string[] = [
  "zero",
  "ra",
  "sp",
  "gp",
  "tp",
  "t0",
  "t1",
  "t2",
  "s0/fp",
  "s1",
  "a0",
  "a1",
  "a2",
  "a3",
  "a4",
  "a5",
  "a6",
  "a7",
  "s2",
  "s3",
  "s4",
  "s5",
  "s6",
  "s7",
  "s8",
  "s9",
  "s10",
  "s11",
  "t3",
  "t4",
  "t5",
  "t6",
];
