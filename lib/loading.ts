// Page-load progress, shared between the hero (which knows what it is fetching) and the loader (which shows it).

type State = {
  /** 0..1. Never goes backwards, and stays below 1 until finish(). */
  progress: number;
  done: boolean;
  /** True while the loader covers the page, so nothing scrolls underneath it. */
  blocking: boolean;
};

let state: State = { progress: 0, done: false, blocking: false };
const listeners = new Set<() => void>();

const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};

export const loading = {
  get: (): State => state,

  report(progress: number) {
    if (!state.done && progress > state.progress) set({ progress: Math.min(progress, 0.99) });
  },

  finish() {
    if (!state.done) set({ progress: 1, done: true });
  },

  block(blocking: boolean) {
    if (state.blocking !== blocking) set({ blocking });
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
