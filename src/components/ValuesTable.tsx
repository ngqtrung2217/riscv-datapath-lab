import { Panel } from "@/components/Panel";
import {
  ANSWER_HEADERS,
  ANSWER_NOTE,
  ANSWER_OPS,
  DATAPATH_ROWS,
} from "@/lib/answer-tables";

interface ValuesTableProps {
  hideValues: boolean;
  currentOp: string | null;
}

export function ValuesTable({ hideValues, currentOp }: ValuesTableProps) {
  return (
    <Panel
      title="Giá trị trên đường dữ liệu"
      hint="Câu 2 · X = không xét"
      className="panel-values"
    >
      <div className="table-wrap">
        <table className="signal-table answer-table values-table">
          <thead>
            <tr>
              <th>Đường tín hiệu / khối</th>
              {ANSWER_OPS.map((op, index) => (
                <th
                  key={op}
                  title={ANSWER_HEADERS[index]}
                  className={op === currentOp ? "is-current" : ""}
                >
                  {op}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DATAPATH_ROWS.map((row) => (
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
