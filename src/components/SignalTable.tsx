import { Panel } from "@/components/Panel";
import { ANSWER_NOTE, ANSWER_OPS, CONTROL_ROWS } from "@/lib/answer-tables";
import type { StepTrace } from "@/lib/simulator";

interface SignalTableProps {
  trace: StepTrace | null;
  hideValues: boolean;
}

export function SignalTable({ trace, hideValues }: SignalTableProps) {
  const currentOp = trace?.decoded.op ?? null;

  return (
    <Panel
      title="Tín hiệu điều khiển"
      hint={currentOp ? `Lệnh hiện tại: ${currentOp}` : "Chưa chạy lệnh"}
      className="panel-signals"
    >
      <p className="formula-line mono">PCSrc = Branch AND Zero</p>
      <div className="table-wrap">
        <table className="signal-table answer-table">
          <thead>
            <tr>
              <th>Tín hiệu</th>
              {ANSWER_OPS.map((op) => (
                <th key={op} className={op === currentOp ? "is-current" : ""}>
                  {op}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTROL_ROWS.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                {row.values.map((value, index) => (
                  <td
                    key={`${row.key}-${ANSWER_OPS[index]}`}
                    className={`mono${
                      ANSWER_OPS[index] === currentOp ? " is-current" : ""
                    }`}
                  >
                    {hideValues ? "?" : value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small-note">{ANSWER_NOTE}</p>
    </Panel>
  );
}
