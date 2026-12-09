"use client";

import { NumberField } from "@/components/NumberField";
import { Panel } from "@/components/Panel";
import { hex } from "@/lib/isa";
import { formatHexInput } from "@/lib/input";
import { DEFAULT_SEED, REG_ABI, type Seed } from "@/lib/program";
import type { StepTrace } from "@/lib/simulator";

interface RegisterPanelProps {
  regs: number[];
  seed: Seed;
  seedVersion: number;
  trace: StepTrace | null;
  canEdit: boolean;
  hideValues: boolean;
  onSeedChange: (seed: Seed) => void;
}

export function RegisterPanel({
  regs,
  seed,
  seedVersion,
  trace,
  canEdit,
  hideValues,
  onSeedChange,
}: RegisterPanelProps) {
  const read1 = trace ? trace.values.rs1 : null;
  const read2 =
    trace && trace.decoded.op !== "lw" ? trace.values.rs2 : null;
  const write = trace?.writes.reg?.index ?? null;

  return (
    <Panel
      title="Thanh ghi"
      hint={canEdit ? "Có thể sửa x5, x9" : "Đã chạy — Đặt lại để sửa"}
      className="panel-regs"
    >
      <div className="seed-editors">
        <label className="seed-field">
          <span>x5 (t0)</span>
          <NumberField
            key={`x5-${seedVersion}`}
            value={seed.x5}
            display={(value) => String(value)}
            onCommit={(x5) => onSeedChange({ ...seed, x5 })}
            disabled={!canEdit}
            ariaLabel="Giá trị x5"
          />
        </label>
        <label className="seed-field">
          <span>x9 (s1)</span>
          <NumberField
            key={`x9-${seedVersion}`}
            value={seed.x9}
            display={formatHexInput}
            onCommit={(x9) => onSeedChange({ ...seed, x9 })}
            validate={(value) =>
              value % 4 === 0
                ? null
                : "x9 phải là bội số của 4 vì lw/sw truy cập word."
            }
            disabled={!canEdit}
            ariaLabel="Giá trị x9"
          />
        </label>
        <button
          type="button"
          className="btn btn-ghost btn-small"
          disabled={!canEdit}
          onClick={() => onSeedChange(DEFAULT_SEED)}
        >
          Khôi phục đề
        </button>
      </div>

      <div className="reg-legend">
        <span className="legend-dot read" /> đọc
        <span className="legend-dot write" /> ghi
      </div>

      <div className="reg-grid">
        {regs.map((value, index) => {
          const hidden =
            hideValues &&
            index !== 0 &&
            !(canEdit && (index === 5 || index === 9));
          return (
            <div
              key={index}
              className={[
                "reg-cell",
                index === read1 ? "is-read" : "",
                index === read2 ? "is-read" : "",
                index === write ? "is-write" : "",
                index === 0 ? "is-zero" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className="reg-id">
                x{index}
                <em>{REG_ABI[index]}</em>
              </span>
              <span className="reg-value mono">
                {hidden ? "?" : hex(value)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="muted small-note">
        x0 luôn bằng 0. Giá trị hiển thị theo hệ hex 32 bit.
      </p>
    </Panel>
  );
}
