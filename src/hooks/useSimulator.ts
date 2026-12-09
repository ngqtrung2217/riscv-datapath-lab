"use client";

import { useCallback, useEffect, useReducer } from "react";
import type { Seed } from "@/lib/program";
import { DEFAULT_SEED } from "@/lib/program";
import type { CpuState, StepTrace } from "@/lib/simulator";
import {
  MAX_STEPS,
  createInitialState,
  executeStep,
} from "@/lib/simulator";

export const SPEEDS = [1600, 1000, 600] as const;

interface SessionState {
  seed: Seed;
  initial: CpuState;
  traces: StepTrace[];
  /** Số bước đã thực hiện; index 0 = chưa chạy lệnh nào. */
  index: number;
  running: boolean;
  speed: number;
  quiz: boolean;
  revealed: boolean;
  /** Tăng mỗi lần đổi seed để buộc các ô nhập reset lại draft. */
  seedVersion: number;
}

type Action =
  | { type: "step" }
  | { type: "back" }
  | { type: "reset" }
  | { type: "seed"; seed: Seed }
  | { type: "running"; running: boolean }
  | { type: "speed"; speed: number }
  | { type: "quiz"; quiz: boolean }
  | { type: "reveal" };

function createSession(seed: Seed = DEFAULT_SEED): SessionState {
  return {
    seed,
    initial: createInitialState(seed),
    traces: [],
    index: 0,
    running: false,
    speed: SPEEDS[1],
    quiz: false,
    revealed: false,
    seedVersion: 0,
  };
}

function reducer(state: SessionState, action: Action): SessionState {
  switch (action.type) {
    case "step": {
      if (state.index < state.traces.length) {
        return {
          ...state,
          index: state.index + 1,
          revealed: false,
        };
      }
      if (state.index >= MAX_STEPS) {
        return { ...state, running: false };
      }
      const before =
        state.index === 0
          ? state.initial
          : state.traces[state.index - 1].stateAfter;
      const trace = executeStep(before);
      if (!trace) return { ...state, running: false };
      return {
        ...state,
        traces: [...state.traces, trace],
        index: state.index + 1,
        revealed: false,
      };
    }
    case "back": {
      if (state.index === 0) return state;
      return {
        ...state,
        index: state.index - 1,
        running: false,
        revealed: false,
      };
    }
    case "reset":
      return {
        ...state,
        index: 0,
        running: false,
        revealed: false,
        // Remount các ô nhập để xoá draft/error chưa commit.
        seedVersion: state.seedVersion + 1,
      };
    case "seed":
      return {
        ...state,
        seed: action.seed,
        initial: createInitialState(action.seed),
        traces: [],
        index: 0,
        running: false,
        revealed: false,
        seedVersion: state.seedVersion + 1,
      };
    case "running":
      return { ...state, running: action.running };
    case "speed":
      return { ...state, speed: action.speed };
    case "quiz":
      return { ...state, quiz: action.quiz, revealed: false };
    case "reveal":
      return { ...state, revealed: true };
  }
}

export function useSimulator() {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createSession(),
  );

  const currentTrace =
    state.index > 0 ? state.traces[state.index - 1] : null;
  const currentState =
    state.index > 0 ? state.traces[state.index - 1].stateAfter : state.initial;

  const step = useCallback(() => dispatch({ type: "step" }), []);
  const back = useCallback(() => dispatch({ type: "back" }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);
  const setSeed = useCallback(
    (seed: Seed) => dispatch({ type: "seed", seed }),
    [],
  );
  const setRunning = useCallback(
    (running: boolean) => dispatch({ type: "running", running }),
    [],
  );
  const setSpeed = useCallback(
    (speed: number) => dispatch({ type: "speed", speed }),
    [],
  );
  const setQuiz = useCallback(
    (quiz: boolean) => dispatch({ type: "quiz", quiz }),
    [],
  );
  const reveal = useCallback(() => dispatch({ type: "reveal" }), []);

  // Tự chạy: mỗi lần index đổi lại hẹn một bước kế tiếp.
  useEffect(() => {
    if (!state.running) return;
    if (state.index >= MAX_STEPS) {
      dispatch({ type: "running", running: false });
      return;
    }
    const id = window.setTimeout(() => dispatch({ type: "step" }), state.speed);
    return () => window.clearTimeout(id);
  }, [state.running, state.index, state.speed]);

  return {
    seed: state.seed,
    seedVersion: state.seedVersion,
    traces: state.traces,
    index: state.index,
    currentTrace,
    currentState,
    running: state.running,
    speed: state.speed,
    quiz: state.quiz,
    revealed: state.revealed,
    hideValues: state.quiz && !state.revealed,
    canEdit: state.index === 0,
    loopCount: state.traces.filter(
      (t) => t.decoded.op === "beq" && t.values.pcsrc === 1,
    ).length,
    step,
    back,
    reset,
    setSeed,
    setRunning,
    setSpeed,
    setQuiz,
    reveal,
  };
}

export type SimulatorApi = ReturnType<typeof useSimulator>;
