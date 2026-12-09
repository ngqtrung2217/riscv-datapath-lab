"use client";

import { useEffect, useRef, useState } from "react";
import { Datapath } from "@/components/Datapath";
import { InstructionPicker } from "@/components/InstructionPicker";
import { MemoryPanel } from "@/components/MemoryPanel";
import { NarrationPanel } from "@/components/NarrationPanel";
import { Panel } from "@/components/Panel";
import { ProgramPanel } from "@/components/ProgramPanel";
import { RegisterPanel } from "@/components/RegisterPanel";
import { SignalTable } from "@/components/SignalTable";
import { ValuesTable } from "@/components/ValuesTable";
import type { Op } from "@/lib/isa";
import { MAX_STEPS } from "@/lib/simulator";
import { SPEEDS, useSimulator } from "@/hooks/useSimulator";

type TabKey =
  | "narration"
  | "program"
  | "signals"
  | "values"
  | "registers"
  | "memory";

const TABS: { key: TabKey; label: string }[] = [
  { key: "narration", label: "Lời giải" },
  { key: "program", label: "Chương trình" },
  { key: "signals", label: "Tín hiệu" },
  { key: "values", label: "Giá trị" },
  { key: "registers", label: "Thanh ghi" },
  { key: "memory", label: "Bộ nhớ" },
];

export function LabPage() {
  const sim = useSimulator();
  const [tab, setTab] = useState<TabKey>("narration");
  const [answerOp, setAnswerOp] = useState<Op>("lw");
  const datapathRef = useRef<HTMLElement | null>(null);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await datapathRef.current?.requestFullscreen();
      }
    } catch {
      // Trình duyệt có thể chặn fullscreen; bỏ qua.
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.code === "Space") {
        if (target?.tagName === "BUTTON") return;
        event.preventDefault();
        sim.step();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        sim.step();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        sim.back();
      } else if (event.key.toLowerCase() === "r") {
        sim.reset();
      } else if (event.key.toLowerCase() === "a") {
        sim.setRunning(!sim.running);
      } else if (event.key.toLowerCase() === "h") {
        sim.setQuiz(!sim.quiz);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sim]);

  const trace = sim.currentTrace;
  const status =
    sim.index === 0
      ? "Sẵn sàng · PC = 0x00401000"
      : `Bước ${sim.index} · ${trace?.decoded.op.toUpperCase()} · vòng ${trace?.iteration}`;

  return (
    <div className="app-shell">
      <header className="page-header">
        <div className="header-main">
          <div className="eyebrow">
            TRƯỜNG ĐẠI HỌC BÁCH KHOA HÀ NỘI · IT3030 — KIẾN TRÚC MÁY TÍNH
          </div>
          <h1>Đường dẫn dữ liệu RISC-V đơn chu kỳ</h1>
        </div>
        <p className="subtitle">
          Bài tập Chương 5 · <span className="mono">lw / sw / or / beq</span> ·
          RV32I
        </p>
      </header>

      <div className="toolbar-wrap">
        <div className="toolbar" role="toolbar" aria-label="Điều khiển mô phỏng">
          <div className="toolbar-group">
            <button
              type="button"
              className="btn"
              onClick={sim.back}
              disabled={sim.index === 0}
              data-testid="step-back"
            >
              ◀ Lùi
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={sim.step}
              disabled={sim.index >= MAX_STEPS}
              data-testid="step-forward"
            >
              Bước tiếp ▶
            </button>
            <button
              type="button"
              className={`btn${sim.running ? " btn-running" : ""}`}
              onClick={() => sim.setRunning(!sim.running)}
              disabled={sim.index >= MAX_STEPS}
              aria-pressed={sim.running}
              data-testid="auto-run"
            >
              {sim.running ? "⏸ Tạm dừng" : "⏵ Tự chạy"}
            </button>
            <button
              type="button"
              className="btn"
              onClick={sim.reset}
              data-testid="reset"
            >
              ↺ Đặt lại
            </button>
          </div>

          <div className="toolbar-group toolbar-options">
            <label className="speed-field">
              <span>Tốc độ</span>
              <select
                value={sim.speed}
                onChange={(event) =>
                  sim.setSpeed(Number(event.target.value))
                }
                aria-label="Tốc độ tự chạy"
              >
                <option value={SPEEDS[0]}>1,6 s</option>
                <option value={SPEEDS[1]}>1,0 s</option>
                <option value={SPEEDS[2]}>0,6 s</option>
              </select>
            </label>
            <button
              type="button"
              className={`btn btn-toggle${sim.quiz ? " is-on" : ""}`}
              onClick={() => sim.setQuiz(!sim.quiz)}
              aria-pressed={sim.quiz}
              data-testid="quiz-toggle"
            >
              {sim.quiz ? "👁 Đang ôn tập" : "👁 Chế độ ôn tập"}
            </button>
            {sim.quiz && sim.index > 0 && !sim.revealed ? (
              <button type="button" className="btn btn-accent" onClick={sim.reveal}>
                Hiện đáp án
              </button>
            ) : null}
          </div>

          <div className="status-chip" aria-live="polite">
            <span>{status}</span>
            {sim.loopCount > 0 && !sim.hideValues ? (
              <span className="status-loop">lặp ×{sim.loopCount}</span>
            ) : null}
          </div>
        </div>
      </div>

      <main className="lab-main">
        <section className="datapath-column" ref={datapathRef}>
          <Panel
            title="Sơ đồ datapath"
            hint={
              <span className="panel-hint-row">
                {trace ? (
                  <span className="mono">{trace.decoded.asm}</span>
                ) : (
                  <span>Đường sáng = dữ liệu đang chạy</span>
                )}
                <span className="legend-chip">
                  <i className="legend-swatch" />
                  dữ liệu
                </span>
                <span className="legend-chip">
                  <i className="legend-swatch control" />
                  điều khiển
                </span>
                <span className="legend-chip">
                  <i className="legend-swatch value">0x…</i>
                  giá trị
                </span>
                <button
                  type="button"
                  className="btn btn-small btn-ghost"
                  onClick={toggleFullscreen}
                  title="Bật/tắt toàn màn hình sơ đồ (Esc để thoát)"
                >
                  ⛶ Toàn màn hình
                </button>
              </span>
            }
          >
            <Datapath
              trace={trace}
              state={sim.currentState}
              hideValues={sim.hideValues}
            />
            <p className="datapath-scroll-hint">
              Kéo ngang để xem toàn bộ sơ đồ →
            </p>
          </Panel>
          {sim.loopCount > 0 && !sim.hideValues ? (
            <div className="loop-banner">
              <b>beq x4, x4 luôn đúng</b> — PC đã quay về L1{" "}
              {sim.loopCount} lần; chương trình lặp vô hạn.
            </div>
          ) : null}
          {sim.index >= MAX_STEPS ? (
            <div className="cap-banner">
              Đã đạt giới hạn {MAX_STEPS} bước mô phỏng. Bấm <b>Đặt lại</b> để
              chạy lại từ đầu.
            </div>
          ) : null}
        </section>

        <aside className="side-panel" aria-label="Các bảng chi tiết">
          <div className="tab-bar" role="tablist" aria-label="Chọn bảng">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                id={`tab-${item.key}`}
                aria-selected={tab === item.key}
                aria-controls="tab-panel"
                className={`tab${tab === item.key ? " is-active" : ""}`}
                onClick={() => setTab(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div
            className="tab-body"
            id="tab-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
          >
            {tab === "narration" ? (
              <NarrationPanel
                trace={trace}
                index={sim.index}
                hideValues={sim.hideValues}
                onReveal={sim.reveal}
              />
            ) : null}

            {tab === "program" ? (
              <ProgramPanel
                currentPc={trace?.values.pc ?? sim.currentState.pc}
                seed={sim.seed}
              />
            ) : null}

            {tab === "signals" ? (
              <>
                <InstructionPicker
                  value={answerOp}
                  currentOp={trace?.decoded.op ?? null}
                  onChange={setAnswerOp}
                />
                <SignalTable op={answerOp} hideValues={sim.hideValues} />
              </>
            ) : null}

            {tab === "values" ? (
              <>
                <InstructionPicker
                  value={answerOp}
                  currentOp={trace?.decoded.op ?? null}
                  onChange={setAnswerOp}
                />
                <ValuesTable op={answerOp} hideValues={sim.hideValues} />
              </>
            ) : null}

            {tab === "registers" ? (
              <RegisterPanel
                regs={sim.currentState.regs}
                seed={sim.seed}
                seedVersion={sim.seedVersion}
                trace={trace}
                canEdit={sim.canEdit}
                hideValues={sim.hideValues}
                onSeedChange={sim.setSeed}
              />
            ) : null}

            {tab === "memory" ? (
              <MemoryPanel
                seed={sim.seed}
                seedVersion={sim.seedVersion}
                state={sim.currentState}
                trace={trace}
                canEdit={sim.canEdit}
                hideValues={sim.hideValues}
                onMemWordChange={(value) =>
                  sim.setSeed({ ...sim.seed, memWord: value })
                }
              />
            ) : null}
          </div>
        </aside>
      </main>

      <footer className="page-footer">
        <span>
          <kbd>Space</kbd>/<kbd>→</kbd> bước · <kbd>←</kbd> lùi ·{" "}
          <kbd>A</kbd> tự chạy · <kbd>R</kbd> đặt lại · <kbd>H</kbd> ôn tập
        </span>
        <span className="footer-author">
          Nguyễn Quang Trung · 202516277
        </span>
      </footer>
    </div>
  );
}
