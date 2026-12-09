"use client";

import { NumberField } from "@/components/NumberField";
import { Panel } from "@/components/Panel";
import { hex } from "@/lib/isa";
import { lwAddress, swAddress, type Seed } from "@/lib/program";
import type { CpuState, StepTrace } from "@/lib/simulator";

interface MemoryPanelProps {
  seed: Seed;
  seedVersion: number;
  state: CpuState;
  trace: StepTrace | null;
  canEdit: boolean;
  hideValues: boolean;
  onMemWordChange: (value: number) => void;
}

export function MemoryPanel({
  seed,
  seedVersion,
  state,
  trace,
  canEdit,
  hideValues,
  onMemWordChange,
}: MemoryPanelProps) {
  const lwAddr = lwAddress(seed.x9);
  const swAddr = swAddress(seed.x9);
  const rows = [
    { addr: lwAddr, role: "lw đọc", editable: true },
    { addr: seed.x9 >>> 0, role: "", editable: false },
    { addr: (seed.x9 + 4) >>> 0, role: "", editable: false },
    { addr: swAddr, role: "sw ghi", editable: false },
  ];

  const access = trace?.values.memAddress ?? null;
  const accessKind =
    trace?.decoded.op === "lw"
      ? "read"
      : trace?.decoded.op === "sw"
        ? "write"
        : null;

  return (
    <Panel
      title="Bộ nhớ dữ liệu"
      hint={`${hex(lwAddr)} … ${hex(swAddr)}`}
      className="panel-mem"
    >
      <div className="mem-list">
        {rows.map((row, index) => {
          const value = state.mem.get(row.addr) ?? 0;
          const isAccess = access === row.addr;
          const stateClass = isAccess ? `is-${accessKind}` : "";
          const hidden = hideValues && !row.editable;
          return (
            <div
              key={`${row.addr}-${index}`}
              className={`mem-row ${stateClass}`.trim()}
            >
              <div className="mem-addr mono">{hex(row.addr)}</div>
              <div className="mem-value mono">
                {row.editable && canEdit ? (
                  <NumberField
                    key={`mem-${seedVersion}`}
                    value={seed.memWord}
                    display={(v) => String(v)}
                    onCommit={onMemWordChange}
                    ariaLabel={`Giá trị word tại ${hex(row.addr)}`}
                    className="mem-input"
                  />
                ) : (
                  <span>{hidden ? "?" : hex(value)}</span>
                )}
              </div>
              <div className="mem-tags">
                {row.role ? <span className="mem-tag">{row.role}</span> : null}
                {isAccess ? (
                  <span className={`mem-tag access-${accessKind}`}>
                    {accessKind === "read" ? "đang đọc" : "đang ghi"}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      <p className="muted small-note">
        Chỉ word tại <span className="mono">{hex(lwAddr)}</span> sửa được trước
        khi chạy. Ô nhớ chưa khởi tạo được đọc là 0.
      </p>
    </Panel>
  );
}
