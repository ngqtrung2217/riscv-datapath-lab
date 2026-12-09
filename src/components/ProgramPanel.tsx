"use client";

import { useState } from "react";
import { EncodingDialog } from "@/components/EncodingDialog";
import { Panel } from "@/components/Panel";
import { hex } from "@/lib/isa";
import { PROGRAM, lwAddress, type ProgramItem, type Seed } from "@/lib/program";

interface ProgramPanelProps {
  currentPc: number;
  seed: Seed;
}

export function ProgramPanel({ currentPc, seed }: ProgramPanelProps) {
  const [selected, setSelected] = useState<ProgramItem | null>(null);

  return (
    <Panel
      title="Chương trình · Câu 1"
      hint="Bấm một lệnh để xem phân rã bit"
      className="panel-program"
    >
      <div className="given-box">
        <div className="given-title">Dữ liệu đề bài</div>
        <div className="given-line mono">
          x5 = {seed.x5} &nbsp;·&nbsp; x9 = {hex(seed.x9)}
        </div>
        <div className="given-line mono">
          Mem[{hex(lwAddress(seed.x9))}] = {seed.memWord} (word)
        </div>
        <div className="given-line muted">
          Bắt đầu tại <span className="mono">0x00401000</span>
        </div>
        <div className="given-questions">
          <div>
            <b>Câu 1:</b> mã máy + địa chỉ của từng lệnh
          </div>
          <div>
            <b>Câu 2:</b> giá trị địa chỉ, dữ liệu, tín hiệu điều khiển khi
            thực hiện từng lệnh
          </div>
        </div>
      </div>

      <div className="prog-list" role="list">
        {PROGRAM.map((item) => {
          const isCurrent = item.address === currentPc;
          return (
            <button
              key={item.address}
              type="button"
              className={`prog-row${isCurrent ? " is-current" : ""}`}
              onClick={() => setSelected(item)}
              aria-label={`${item.asm} tại ${hex(item.address)}`}
            >
              <span className="prog-addr mono">{hex(item.address)}</span>
              <span className="prog-asm mono">
                {item.label ? <span className="prog-label">{item.label}:</span> : null}
                {item.asm}
              </span>
              <span className="prog-word mono">{hex(item.word)}</span>
              {isCurrent ? <span className="prog-pcmark">PC</span> : null}
            </button>
          );
        })}
      </div>

      {selected ? (
        <EncodingDialog item={selected} onClose={() => setSelected(null)} />
      ) : null}
    </Panel>
  );
}
