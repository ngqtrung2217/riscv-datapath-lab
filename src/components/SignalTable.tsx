import { Panel } from "@/components/Panel";
import { ANSWER_NOTE, ANSWER_OPS, CONTROL_ROWS } from "@/lib/answer-tables";
import type { Op } from "@/lib/isa";

interface SignalTableProps {
  op: Op;
  hideValues: boolean;
}

export function SignalTable({ op, hideValues }: SignalTableProps) {
  const index = ANSWER_OPS.indexOf(op);

  return (
    <Panel
      title="Tín hiệu điều khiển"
      hint={`Lệnh: ${op}`}
      className="panel-signals"
    >
      <p className="formula-line mono">PCSrc = Branch AND Zero</p>
      <table className="answer-vertical">
        <tbody>
          {CONTROL_ROWS.map((row) => (
            <tr key={row.key}>
              <th scope="row">{row.label}</th>
              <td className="mono">
                {hideValues ? "?" : row.values[index]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small-note">{ANSWER_NOTE}</p>
    </Panel>
  );
}
