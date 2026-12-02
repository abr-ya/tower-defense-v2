import type { GameStateStore, GameStateListener } from "../game/stateStore";
import { createHudView, type HudView } from "./hudView";

const INITIAL_STATUS = "Ready to start the wave.";

export interface HudOptions {
  store: GameStateStore;
  onStartWave: () => void;
}

export interface Hud {
  dispose: () => void;
  setStatus: (message: string) => void;
}

interface StatElements {
  container: HTMLDivElement;
  value: HTMLElement;
}

export function createHud({ store, onStartWave }: HudOptions): Hud {
  const container = document.createElement("div");
  container.className = "hud";
  container.setAttribute("role", "group");
  container.setAttribute("aria-label", "Game status");

  const bar = document.createElement("div");
  bar.className = "hud__bar";

  const stats = document.createElement("dl");
  stats.className = "hud__stats";

  const lives = createStat("Castle", "lives");
  const money = createStat("Gold", "money");
  const wave = createStat("Wave", "wave");
  stats.append(lives.container, money.container, wave.container);

  const startButton = document.createElement("button");
  startButton.type = "button";
  startButton.className = "hud__start";
  startButton.textContent = "Start wave";

  const status = document.createElement("p");
  status.className = "hud__status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.textContent = INITIAL_STATUS;

  bar.append(stats, startButton);
  container.append(bar, status);
  document.body.append(container);

  let previousView: HudView | null = null;

  const render: GameStateListener = (state) => {
    const view = createHudView(state);

    if (previousView?.lives !== view.lives) {
      lives.value.textContent = view.lives;
    }
    if (previousView?.money !== view.money) {
      money.value.textContent = view.money;
    }
    if (previousView?.wave !== view.wave) {
      wave.value.textContent = view.wave;
    }
    if (previousView?.startDisabled !== view.startDisabled) {
      startButton.disabled = view.startDisabled;
    }

    previousView = view;
  };

  const unsubscribe = store.subscribe(render);

  const handleStart = (): void => {
    onStartWave();
  };
  startButton.addEventListener("click", handleStart);

  return {
    setStatus: (message) => {
      status.textContent = message;
    },
    dispose: () => {
      unsubscribe();
      startButton.removeEventListener("click", handleStart);
      container.remove();
    },
  };
}

function createStat(label: string, key: string): StatElements {
  const container = document.createElement("div");
  container.className = "hud__stat";

  const term = document.createElement("dt");
  term.textContent = label;

  const value = document.createElement("dd");
  value.dataset.hudValue = key;
  value.textContent = "0";

  container.append(term, value);
  return { container, value };
}
