import { Panel } from "@/components/Panel";
import { ANSWER_NOTE, ANSWER_OPS, DATAPATH_ROWS } from "@/lib/answer-tables";
import type { Op } from "@/lib/isa";

interface ValuesTableProps {
  op: Op;
  hideValues: boolean;
}

export function ValuesTable({ op, hideValues }: ValuesTableProps) {
  const index = ANSWER_OPS.indexOf(op);

  return (
    <Panel
      title="Giá trị trên đường dữ liệu"
      hint={`Lệnh: ${op}`}
      className="panel-values"
    >
      <table className="answer-vertical values-table">
        <tbody>
          {DATAPATH_ROWS.map((row) => (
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
