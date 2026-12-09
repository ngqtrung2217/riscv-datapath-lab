import { hex } from "@/lib/isa";
import type { CpuState, StepTrace } from "@/lib/simulator";
import { INSTRUCTION_MEMORY } from "@/lib/program";
import {
  ACTIVE_BLOCKS,
  ACTIVE_WIRES,
  CONTROL_BADGES,
  VALUE_LABELS,
  type ValueSource,
} from "@/lib/datapath-active";
import {
  AND_GATE,
  BLOCKS,
  CANVAS,
  MUXES,
  PORTS,
  WIRES,
} from "@/lib/datapath-layout";

interface DatapathProps {
  trace: StepTrace | null;
  state: CpuState;
  hideValues: boolean;
}

const BLOCK_TITLES: Record<string, string> = {
  pc: "PC — Program Counter: địa chỉ lệnh đang được thực hiện",
  imem: "Instruction memory: đọc lệnh 32-bit tại địa chỉ PC",
  control: "Control: giải mã opcode và sinh 7 tín hiệu điều khiển",
  regs: "Registers: 32 thanh ghi 32-bit, 2 cổng đọc và 1 cổng ghi",
  immgen: "Imm Gen: mở rộng dấu immediate 12 bit thành 32 bit",
  alucontrol: "ALU control: chọn phép ALU từ ALUOp, funct3 và funct7[5]",
  alu: "ALU: tính toán và xuất tín hiệu Zero",
  dmem: "Data memory: đọc/ghi word dữ liệu tại địa chỉ ALU result",
  add4: "Add: tính PC + 4",
  addsum: "Add Sum: tính địa chỉ nhánh PC + immediate",
};

const MUX_TITLES: Record<string, string> = {
  muxAluSrc: "Mux ALUSrc: 0 = Read data 2, 1 = immediate (Imm Gen)",
  muxMemToReg:
    "Mux MemtoReg: 0 = ALU result, 1 = dữ liệu đọc từ Data memory",
  muxPc: "Mux PCSrc: 0 = PC + 4, 1 = địa chỉ nhánh (PC + imm)",
};

function formatValue(
  source: ValueSource,
  trace: StepTrace | null,
  state: CpuState,
): string | null {
  if (!trace) {
    if (source === "pc") return hex(state.pc);
    if (source === "instruction") {
      const word = INSTRUCTION_MEMORY.get(state.pc);
      return word === undefined ? null : hex(word);
    }
    return null;
  }

  const v = trace.values;
  switch (source) {
    case "pc":
      return hex(v.pc);
    case "instruction":
      return hex(v.instructionWord);
    case "readData1":
      return hex(v.readData1);
    case "readData2":
      return hex(v.readData2);
    case "imm":
      return `${v.imm}`;
    case "aluResult":
      return hex(v.aluResult);
    case "memAddress":
      return hex(v.memAddress);
    case "memReadData":
      return v.memReadData === null ? null : hex(v.memReadData);
    case "writeData":
      return v.writeData === null ? null : hex(v.writeData);
    case "pcPlus4":
      return hex(v.pcPlus4);
    case "branchTarget":
      return hex(v.branchTarget);
    case "nextPc":
      return hex(v.nextPc);
    case "zero":
      return String(v.zero);
    case "pcsrc":
      return String(v.pcsrc);
  }
}

function controlValue(trace: StepTrace | null, key: string): string | null {
  if (!trace) return null;
  const c = trace.control;
  switch (key) {
    case "branch":
      return String(c.branch);
    case "memRead":
      return String(c.memRead);
    case "memWrite":
      return String(c.memWrite);
    case "memToReg":
      return String(c.memToReg);
    case "aluSrc":
      return String(c.aluSrc);
    case "regWrite":
      return String(c.regWrite);
    case "aluOp":
      return c.aluOp;
    case "zero":
      return String(trace.values.zero);
    case "pcsrc":
      return String(trace.values.pcsrc);
    default:
      return null;
  }
}

function isAsserted(key: string, value: string): boolean {
  if (key === "aluOp") return value !== "00";
  return value === "1";
}

export function Datapath({ trace, state, hideValues }: DatapathProps) {
  const op = trace?.decoded.op ?? null;
  const activeBlocks = op ? new Set(ACTIVE_BLOCKS[op]) : null;
  const activeWires = op ? new Set(ACTIVE_WIRES[op]) : null;

  return (
    <div className="datapath-shell">
      <svg
        viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
        className="datapath-svg"
        role="img"
        aria-label="Sơ đồ datapath RISC-V đơn chu kỳ"
      >
        <defs>
          <marker
            id="dp-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#7b8794" />
          </marker>
          <marker
            id="dp-arrow-active"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#1f6fb2" />
          </marker>
          <marker
            id="dp-arrow-control"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#b03a2e" />
          </marker>
          <marker
            id="dp-arrow-control-active"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#c0392b" />
          </marker>
        </defs>

        {/* Dây nối */}
        {WIRES.map((wire) => {
          const active = activeWires?.has(wire.id) ?? false;
          const dimmed = activeWires !== null && !active;
          const points = wire.points.map((p) => `${p.x},${p.y}`).join(" ");
          const isControl = wire.kind === "control";
          const marker = isControl
            ? active
              ? "url(#dp-arrow-control-active)"
              : "url(#dp-arrow-control)"
            : active
              ? "url(#dp-arrow-active)"
              : "url(#dp-arrow)";
          return (
            <g key={wire.id}>
              <polyline
                points={points}
                className={[
                  "dp-wire",
                  isControl ? "is-control" : "",
                  active ? "is-active" : "",
                  dimmed ? "is-dim" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                markerEnd={wire.arrow === false ? undefined : marker}
              />
              {active && !isControl ? (
                <polyline
                  points={points}
                  className="dp-pulse"
                  aria-hidden="true"
                />
              ) : null}
            </g>
          );
        })}

        {/* Khối chức năng */}
        {BLOCKS.map((block) => {
          const active = activeBlocks?.has(block.id) ?? false;
          const dimmed = activeBlocks !== null && !active;
          return (
            <g
              key={block.id}
              className={[
                "dp-block",
                active ? "is-active" : "",
                dimmed ? "is-dim" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <title>{BLOCK_TITLES[block.id] ?? block.label}</title>
              <rect
                x={block.x}
                y={block.y}
                width={block.w}
                height={block.h}
                rx={block.rx ?? 4}
              />
              <text
                x={block.x + block.w / 2}
                y={block.y + block.h / 2 + 4}
                textAnchor="middle"
                className="dp-block-text"
              >
                {block.label}
              </text>
            </g>
          );
        })}

        {/* MUX */}
        {MUXES.map((mux) => {
          const active = activeBlocks?.has(mux.id) ?? false;
          const dimmed = activeBlocks !== null && !active;
          const d = `M ${mux.x} ${mux.y} L ${mux.x + mux.w} ${mux.y + mux.h * 0.18} L ${mux.x + mux.w} ${mux.y + mux.h * 0.82} L ${mux.x} ${mux.y + mux.h} Z`;
          return (
            <g
              key={mux.id}
              className={[
                "dp-block",
                active ? "is-active" : "",
                dimmed ? "is-dim" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <title>{MUX_TITLES[mux.id] ?? mux.id}</title>
              <path d={d} />
              <text
                x={mux.x + mux.w / 2}
                y={mux.y + mux.h / 2 + 3}
                textAnchor="middle"
                className="dp-block-text"
              >
                Mux
              </text>
              <text
                x={mux.x - 6}
                y={mux.y + mux.h * 0.3 + 3}
                textAnchor="end"
                className="dp-port"
              >
                0
              </text>
              <text
                x={mux.x - 6}
                y={mux.y + mux.h * 0.74 + 3}
                textAnchor="end"
                className="dp-port"
              >
                1
              </text>
            </g>
          );
        })}

        {/* Cổng AND */}
        <g
          className={[
            "dp-block",
            activeBlocks?.has(AND_GATE.id) ? "is-active" : "",
            activeBlocks !== null && !activeBlocks.has(AND_GATE.id)
              ? "is-dim"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <title>PCSrc = Branch AND Zero</title>
          <path
            d={`M ${AND_GATE.x} ${AND_GATE.y} L ${AND_GATE.x + AND_GATE.w * 0.55} ${AND_GATE.y} Q ${AND_GATE.x + AND_GATE.w * 1.05} ${AND_GATE.y + AND_GATE.h / 2} ${AND_GATE.x + AND_GATE.w * 0.55} ${AND_GATE.y + AND_GATE.h} L ${AND_GATE.x} ${AND_GATE.y + AND_GATE.h} Z`}
          />
        </g>

        {/* Nhãn cổng */}
        {PORTS.map((port) => (
          <text
            key={`${port.text}-${port.x}-${port.y}`}
            x={port.x}
            y={port.y}
            textAnchor={port.anchor}
            className={`dp-port${port.optional ? " is-optional" : ""}`}
          >
            {port.text}
          </text>
        ))}

        {/* Giá trị trên dây */}
        {VALUE_LABELS.map((label) => {
          const active = activeWires?.has(label.wire) ?? false;
          const fallback =
            !trace && (label.source === "pc" || label.source === "instruction");
          if (!active && !fallback) return null;
          const raw = formatValue(label.source, trace, state);
          if (raw === null) return null;
          const text = hideValues ? "?" : raw;
          return (
            <text
              key={label.id}
              x={label.x}
              y={label.y}
              textAnchor={label.anchor}
              className={`dp-value${hideValues ? " is-hidden" : ""}`}
            >
              {text}
            </text>
          );
        })}

        {/* Badge tín hiệu điều khiển */}
        {CONTROL_BADGES.map((badge) => {
          const value = controlValue(trace, badge.key);
          const text = value === null ? "—" : hideValues ? "?" : value;
          const asserted =
            value !== null && !hideValues && isAsserted(badge.key, value);
          const width = badge.label.length * 5.9 + 38;
          return (
            <g
              key={badge.key}
              className={[
                "dp-ctrl-badge",
                asserted ? "is-on" : "is-off",
                hideValues ? "is-hidden" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <rect
                x={badge.x}
                y={badge.y}
                width={width}
                height={17}
                rx={3}
              />
              <text x={badge.x + 6} y={badge.y + 12}>
                {badge.label} = {text}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
