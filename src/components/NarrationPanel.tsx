"use client";

import { Panel } from "@/components/Panel";
import type { StepTrace } from "@/lib/simulator";

interface NarrationPanelProps {
  trace: StepTrace | null;
  index: number;
  hideValues: boolean;
  onReveal: () => void;
}

export function NarrationPanel({
  trace,
  index,
  hideValues,
  onReveal,
}: NarrationPanelProps) {
  if (!trace) {
    return (
      <Panel title="Lời giải từng bước" className="panel-narration">
        <p className="muted">
          Bấm <b>Bước</b> (hoặc phím <kbd>Space</kbd>) để chạy lệnh đầu tiên:
          nạp <span className="mono">lw x6, -4(x9)</span>.
        </p>
        <p className="muted">
          Sơ đồ sẽ sáng dần theo đường đi dữ liệu; bảng tín hiệu điều khiển cập
          nhật theo từng lệnh.
        </p>
      </Panel>
    );
  }

  if (hideValues) {
    return (
      <Panel
        title={`Lời giải bước ${index}`}
        hint={`${trace.decoded.op} · vòng ${trace.iteration}`}
        className="panel-narration"
      >
        <div className="quiz-card">
          <p className="quiz-question">
            Tự đoán trước: địa chỉ ALU tính, dữ liệu đọc/ghi, thanh ghi được
            ghi và tín hiệu điều khiển của lệnh{" "}
            <span className="mono">{trace.decoded.asm}</span>.
          </p>
          <button type="button" className="btn btn-primary" onClick={onReveal}>
            Hiện đáp án bước này
          </button>
        </div>
      </Panel>
    );
  }

  return (
    <Panel
      title={`Lời giải bước ${index}`}
      hint={`${trace.decoded.op} · vòng ${trace.iteration}`}
      className="panel-narration"
    >
      <ol className="narration-list" aria-live="polite">
        {trace.narration.map((line, lineIndex) => (
          <li key={lineIndex}>{line}</li>
        ))}
      </ol>
      {trace.decoded.op === "beq" && trace.values.pcsrc === 1 ? (
        <p className="loop-note">
          beq x4, x4 luôn đúng → chương trình lặp vô hạn. Bấm Bước để xem vòng
          tiếp theo.
        </p>
      ) : null}
    </Panel>
  );
}
