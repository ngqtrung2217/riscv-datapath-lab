import { Panel } from "@/components/Panel";
import type { Op } from "@/lib/isa";
import { CONTROL, type ControlSignals, type StepTrace } from "@/lib/simulator";

interface SignalTableProps {
  trace: StepTrace | null;
  hideValues: boolean;
}

const OPS: Op[] = ["lw", "sw", "or", "beq"];

const ROWS: {
  key: string;
  label: string;
  read: (control: ControlSignals) => string;
}[] = [
  { key: "branch", label: "Branch", read: (c) => String(c.branch) },
  { key: "memRead", label: "MemRead", read: (c) => String(c.memRead) },
  { key: "memToReg", label: "MemtoReg", read: (c) => String(c.memToReg) },
  { key: "aluOp", label: "ALUOp", read: (c) => c.aluOp },
  { key: "memWrite", label: "MemWrite", read: (c) => String(c.memWrite) },
  { key: "aluSrc", label: "ALUSrc", read: (c) => String(c.aluSrc) },
  { key: "regWrite", label: "RegWrite", read: (c) => String(c.regWrite) },
  {
    key: "aluControl",
    label: "ALU control",
    read: (c) => `${c.aluControl} (${c.aluFunction})`,
  },
];

export function SignalTable({ trace, hideValues }: SignalTableProps) {
  const currentOp = trace?.decoded.op ?? null;

  const current = trace
    ? [
        ...ROWS.slice(0, 7).map((row) => ({
          key: row.key,
          label: row.label,
          value: row.read(trace.control),
        })),
        {
          key: "aluControl",
          label: "ALU control",
          value: `${trace.control.aluControl} (${trace.control.aluFunction})`,
        },
        { key: "zero", label: "Zero", value: String(trace.values.zero) },
        { key: "pcsrc", label: "PCSrc", value: String(trace.values.pcsrc) },
      ]
    : [];

  return (
    <Panel
      title="Tín hiệu điều khiển"
      hint={currentOp ? `Lệnh hiện tại: ${currentOp}` : "Chưa chạy lệnh"}
      className="panel-signals"
    >
      <div className="signal-current" aria-live="polite">
        {current.length === 0 ? (
          <p className="muted hint-line">
            Bấm <b>Bước</b> để xem tín hiệu điều khiển của lệnh đầu tiên.
          </p>
        ) : (
          current.map((item) => {
            const shown = hideValues ? "?" : item.value;
            const on =
              !hideValues &&
              (item.key === "aluOp"
                ? item.value !== "00"
                : item.key === "aluControl"
                  ? true
                  : item.value === "1");
            return (
              <div
                key={item.key}
                className={`signal-pill${on ? " is-on" : ""}`}
              >
                <span className="signal-name">{item.label}</span>
                <span className="signal-value mono">{shown}</span>
              </div>
            );
          })
        )}
      </div>
      <p className="formula-line mono">PCSrc = Branch AND Zero</p>

      <div className="table-wrap">
        <table className="signal-table">
          <thead>
            <tr>
              <th>Tín hiệu</th>
              {OPS.map((op) => (
                <th key={op} className={op === currentOp ? "is-current" : ""}>
                  {op}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                {OPS.map((op) => (
                  <td
                    key={op}
                    className={`mono${op === currentOp ? " is-current" : ""}`}
                  >
                    {hideValues ? "?" : row.read(CONTROL[op])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
