/** Toạ độ + dây nối của sơ đồ datapath đơn chu kỳ (vẽ lại theo slide Chương 5). */

export interface Point {
  x: number;
  y: number;
}

export interface BlockSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  rx?: number;
}

export interface MuxSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WireSpec {
  id: string;
  points: Point[];
  kind: "data" | "control";
  /** Mặc định có mũi tên ở điểm cuối; tắt cho các dây nối tiếp nhau. */
  arrow?: boolean;
}

export interface PortLabelSpec {
  x: number;
  y: number;
  text: string;
  anchor: "start" | "middle" | "end";
  /** Nhãn phụ, ẩn ở chế độ vừa màn hình để đỡ rối. */
  optional?: boolean;
}

export const CANVAS = { width: 1160, height: 800 };

export const BLOCKS: BlockSpec[] = [
  { id: "pc", x: 24, y: 330, w: 76, h: 92, label: "PC", rx: 4 },
  { id: "imem", x: 150, y: 260, w: 190, h: 210, label: "Instruction memory", rx: 4 },
  { id: "control", x: 330, y: 140, w: 130, h: 100, label: "Control", rx: 18 },
  { id: "regs", x: 450, y: 260, w: 190, h: 230, label: "Registers", rx: 4 },
  { id: "immgen", x: 450, y: 620, w: 150, h: 100, label: "Imm Gen", rx: 18 },
  { id: "alucontrol", x: 660, y: 630, w: 150, h: 100, label: "ALU control", rx: 18 },
  { id: "alu", x: 710, y: 300, w: 100, h: 130, label: "ALU", rx: 4 },
  { id: "dmem", x: 850, y: 270, w: 170, h: 180, label: "Data memory", rx: 4 },
  { id: "add4", x: 150, y: 70, w: 80, h: 64, label: "Add", rx: 4 },
  { id: "addsum", x: 640, y: 70, w: 90, h: 64, label: "Add Sum", rx: 4 },
];

export const MUXES: MuxSpec[] = [
  { id: "muxAluSrc", x: 660, y: 520, w: 54, h: 76 },
  { id: "muxMemToReg", x: 1040, y: 300, w: 56, h: 80 },
  { id: "muxPc", x: 860, y: 60, w: 56, h: 84 },
];

export const AND_GATE = { id: "andGate", x: 700, y: 180, w: 50, h: 40 };

export const PORTS: PortLabelSpec[] = [
  { x: 145, y: 304, text: "Read address", anchor: "end" },
  { x: 445, y: 288, text: "Read register 1", anchor: "end", optional: true },
  { x: 445, y: 328, text: "Read register 2", anchor: "end", optional: true },
  { x: 445, y: 388, text: "Write register", anchor: "end", optional: true },
  { x: 645, y: 314, text: "Read data 1", anchor: "start", optional: true },
  { x: 645, y: 354, text: "Read data 2", anchor: "start", optional: true },
  { x: 550, y: 510, text: "Write data", anchor: "start", optional: true },
  { x: 845, y: 304, text: "Address", anchor: "end", optional: true },
  { x: 894, y: 462, text: "Write data", anchor: "start", optional: true },
  { x: 445, y: 666, text: "Instruction [31-0]", anchor: "end", optional: true },
  { x: 652, y: 616, text: "ALUOp", anchor: "end", optional: true },
  { x: 735, y: 620, text: "Instruction [30,14-12]", anchor: "middle", optional: true },
  { x: 112, y: 120, text: "4", anchor: "end" },
  { x: 816, y: 386, text: "Zero", anchor: "start", optional: true },
];

export const WIRES: WireSpec[] = [
  // PC và hai adder phía trên
  { id: "pc.spine", points: [{ x: 62, y: 330 }, { x: 62, y: 12 }], kind: "data", arrow: false },
  { id: "pc.add4", points: [{ x: 62, y: 100 }, { x: 150, y: 100 }], kind: "data" },
  { id: "pc.addsum", points: [{ x: 62, y: 25 }, { x: 640, y: 25 }, { x: 640, y: 100 }], kind: "data" },
  { id: "pc.muxout", points: [{ x: 916, y: 102 }, { x: 940, y: 102 }, { x: 940, y: 12 }, { x: 62, y: 12 }], kind: "data", arrow: false },
  { id: "pc.imem", points: [{ x: 100, y: 376 }, { x: 125, y: 376 }, { x: 125, y: 322 }, { x: 150, y: 322 }], kind: "data" },
  { id: "add4.const", points: [{ x: 118, y: 116 }, { x: 150, y: 116 }], kind: "data" },
  { id: "add4.out", points: [{ x: 230, y: 102 }, { x: 230, y: 45 }, { x: 860, y: 45 }, { x: 860, y: 88 }], kind: "data" },
  { id: "addsum.out", points: [{ x: 730, y: 102 }, { x: 800, y: 102 }, { x: 800, y: 116 }, { x: 860, y: 116 }], kind: "data" },

  // Instruction fields
  { id: "instr.opcode", points: [{ x: 340, y: 310 }, { x: 360, y: 310 }, { x: 360, y: 240 }, { x: 395, y: 240 }], kind: "data" },
  { id: "instr.rs1", points: [{ x: 340, y: 330 }, { x: 380, y: 330 }, { x: 380, y: 300 }, { x: 450, y: 300 }], kind: "data" },
  { id: "instr.rs2", points: [{ x: 340, y: 350 }, { x: 390, y: 350 }, { x: 390, y: 340 }, { x: 450, y: 340 }], kind: "data" },
  { id: "instr.rd", points: [{ x: 340, y: 370 }, { x: 400, y: 370 }, { x: 400, y: 400 }, { x: 450, y: 400 }], kind: "data" },
  { id: "instr.imm", points: [{ x: 340, y: 410 }, { x: 420, y: 410 }, { x: 420, y: 670 }, { x: 450, y: 670 }], kind: "data" },
  { id: "instr.aluc", points: [{ x: 340, y: 430 }, { x: 435, y: 430 }, { x: 435, y: 735 }, { x: 630, y: 735 }, { x: 630, y: 665 }, { x: 660, y: 665 }], kind: "data" },

  // Imm Gen
  { id: "imm.alu", points: [{ x: 600, y: 660 }, { x: 620, y: 660 }, { x: 620, y: 575 }, { x: 660, y: 575 }], kind: "data" },
  { id: "imm.addsum", points: [{ x: 600, y: 660 }, { x: 648, y: 660 }, { x: 648, y: 150 }, { x: 685, y: 150 }, { x: 685, y: 134 }], kind: "data" },

  // Registers / ALU / Data memory
  { id: "regs.rd1", points: [{ x: 640, y: 300 }, { x: 675, y: 300 }, { x: 675, y: 340 }, { x: 710, y: 340 }], kind: "data" },
  { id: "regs.rd2", points: [{ x: 640, y: 340 }, { x: 645, y: 340 }, { x: 645, y: 540 }, { x: 660, y: 540 }], kind: "data" },
  { id: "regs.rd2.dmem", points: [{ x: 645, y: 400 }, { x: 690, y: 400 }, { x: 690, y: 505 }, { x: 890, y: 505 }, { x: 890, y: 450 }], kind: "data" },
  { id: "alu.b", points: [{ x: 714, y: 558 }, { x: 714, y: 445 }, { x: 700, y: 445 }, { x: 700, y: 390 }, { x: 710, y: 390 }], kind: "data" },
  { id: "alu.out.addr", points: [{ x: 810, y: 355 }, { x: 825, y: 355 }, { x: 825, y: 310 }, { x: 850, y: 310 }], kind: "data" },
  { id: "alu.out.wb", points: [{ x: 825, y: 355 }, { x: 825, y: 480 }, { x: 1030, y: 480 }, { x: 1030, y: 325 }, { x: 1040, y: 325 }], kind: "data" },
  { id: "dmem.rd", points: [{ x: 1020, y: 320 }, { x: 1030, y: 320 }, { x: 1030, y: 355 }, { x: 1040, y: 355 }], kind: "data" },
  { id: "wb", points: [{ x: 1096, y: 340 }, { x: 1120, y: 340 }, { x: 1120, y: 765 }, { x: 420, y: 765 }, { x: 420, y: 500 }, { x: 545, y: 500 }, { x: 545, y: 490 }], kind: "data" },
  { id: "zero", points: [{ x: 810, y: 395 }, { x: 835, y: 395 }, { x: 835, y: 240 }, { x: 735, y: 240 }, { x: 735, y: 220 }], kind: "data" },
  { id: "alu.ctrl", points: [{ x: 735, y: 630 }, { x: 735, y: 430 }], kind: "data" },
  { id: "and.out", points: [{ x: 750, y: 200 }, { x: 888, y: 200 }, { x: 888, y: 144 }], kind: "control" },

  // Control unit + các nhánh điều khiển
  { id: "ctrl.branch", points: [{ x: 460, y: 165 }, { x: 714, y: 165 }, { x: 714, y: 180 }], kind: "control" },
  { id: "ctrl.regwrite", points: [{ x: 395, y: 270 }, { x: 450, y: 270 }], kind: "control" },
  { id: "ctrl.alusrc", points: [{ x: 395, y: 505 }, { x: 687, y: 505 }, { x: 687, y: 520 }], kind: "control" },
  { id: "ctrl.aluop", points: [{ x: 395, y: 540 }, { x: 630, y: 540 }, { x: 630, y: 650 }, { x: 660, y: 650 }], kind: "control" },
  { id: "ctrl.memread", points: [{ x: 395, y: 605 }, { x: 840, y: 605 }, { x: 840, y: 430 }, { x: 850, y: 430 }], kind: "control" },
  { id: "ctrl.memwrite", points: [{ x: 395, y: 612 }, { x: 845, y: 612 }, { x: 845, y: 445 }, { x: 850, y: 445 }], kind: "control" },
  { id: "ctrl.memtoreg", points: [{ x: 395, y: 640 }, { x: 410, y: 640 }, { x: 410, y: 745 }, { x: 1060, y: 745 }, { x: 1060, y: 380 }], kind: "control" },
  { id: "ctrl.trunk", points: [{ x: 395, y: 240 }, { x: 395, y: 640 }], kind: "control", arrow: false },
];
