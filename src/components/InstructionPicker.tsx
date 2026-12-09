"use client";

import { ANSWER_HEADERS, ANSWER_OPS } from "@/lib/answer-tables";
import type { Op } from "@/lib/isa";

interface InstructionPickerProps {
  value: Op;
  currentOp: Op | null;
  onChange: (op: Op) => void;
}

export function InstructionPicker({
  value,
  currentOp,
  onChange,
}: InstructionPickerProps) {
  return (
    <div
      className="instruction-picker"
      role="tablist"
      aria-label="Chọn lệnh để xem đáp án"
    >
      {ANSWER_OPS.map((op, index) => (
        <button
          key={op}
          type="button"
          role="tab"
          aria-selected={value === op}
          className={[
            "instruction-chip",
            value === op ? "is-selected" : "",
            currentOp === op ? "is-live" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          title={ANSWER_HEADERS[index]}
          onClick={() => onChange(op)}
          data-testid={`answer-op-${op}`}
        >
          <span className="mono">{op}</span>
          {currentOp === op ? (
            <span className="live-dot" aria-label="lệnh đang chạy" />
          ) : null}
        </button>
      ))}
    </div>
  );
}
