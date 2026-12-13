import type { GameStateStore, GameStateListener } from "../game/stateStore";
import { createHudView, type HudView } from "./hudView";

const INITIAL_STATUS = "Ready to start the wave.";

export interface DevelopmentControls {
  onSpawnEnemy: () => void;
  onSpawnPair: () => void;
  onDamage: () => void;
}

export interface DevelopmentControlEntry {
  label: string;
  handler: () => void;
}

export function createDevelopmentControlEntries(
  controls?: DevelopmentControls,
): DevelopmentControlEntry[] {
  if (!controls) {
    return [];
  }

  return [
    { label: "Spawn 1", handler: controls.onSpawnEnemy },
    { label: "Spawn 2", handler: controls.onSpawnPair },
    { label: "Damage 25", handler: controls.onDamage },
  ];
}

export interface HudOptions {
  store: GameStateStore;
  onStartWave: () => void;
  onBuildTower: () => void;
  buildCost: number;
  onToggleMute?: () => void;
  developmentControls?: DevelopmentControls;
}

export interface Hud {
  dispose: () => void;
  setStatus: (message: string) => void;
  setPlacementMode: (active: boolean) => void;
  setMuted: (muted: boolean) => void;
}

export function formatBuildLabel(cost: number): string {
  return `Build archer · ${cost}g`;
}

export function formatMuteLabel(muted: boolean): string {
  return muted ? "Unmute" : "Mute";
}

interface StatElements {
  container: HTMLDivElement;
  value: HTMLElement;
}

export function createHud({
  store,
  onStartWave,
  onBuildTower,
  buildCost,
  onToggleMute,
  developmentControls,
}: HudOptions): Hud {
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

  const actions = document.createElement("div");
  actions.className = "hud__actions";

  const buildButton = document.createElement("button");
  buildButton.type = "button";
  buildButton.className = "hud__build";
  buildButton.textContent = formatBuildLabel(buildCost);
  buildButton.setAttribute("aria-pressed", "false");

  const startButton = document.createElement("button");
  startButton.type = "button";
  startButton.className = "hud__start";
  startButton.textContent = "Start wave";

  const muteButton = onToggleMute
    ? document.createElement("button")
    : null;

  if (muteButton) {
    muteButton.type = "button";
    muteButton.className = "hud__mute";
    muteButton.textContent = formatMuteLabel(false);
    muteButton.setAttribute("aria-pressed", "false");
  }

  const status = document.createElement("p");
  status.className = "hud__status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.textContent = INITIAL_STATUS;

  const devButtons: Array<{ button: HTMLButtonElement; handler: () => void }> =
    [];
  let devBar: HTMLDivElement | null = null;
  const devEntries = createDevelopmentControlEntries(developmentControls);

  if (devEntries.length > 0) {
    devBar = document.createElement("div");
    devBar.className = "hud__dev";
    devBar.setAttribute("role", "group");
    devBar.setAttribute("aria-label", "Development controls");

    for (const { label, handler } of devEntries) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "hud__dev-button";
      button.textContent = label;
      button.addEventListener("click", handler);
      devButtons.push({ button, handler });
      devBar.append(button);
    }
  }

  actions.append(buildButton, startButton);

  if (muteButton) {
    actions.append(muteButton);
  }

  bar.append(stats, actions);
  container.append(bar);

  if (devBar) {
    container.append(devBar);
  }

  container.append(status);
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

  const handleBuild = (): void => {
    onBuildTower();
  };
  buildButton.addEventListener("click", handleBuild);

  const handleMute = (): void => {
    onToggleMute?.();
  };

  if (muteButton) {
    muteButton.addEventListener("click", handleMute);
  }

  return {
    setStatus: (message) => {
      status.textContent = message;
    },
    setPlacementMode: (active) => {
      buildButton.classList.toggle("is-active", active);
      buildButton.setAttribute("aria-pressed", String(active));
    },
    setMuted: (muted) => {
      if (!muteButton) {
        return;
      }

      muteButton.textContent = formatMuteLabel(muted);
      muteButton.setAttribute("aria-pressed", String(muted));
    },
    dispose: () => {
      unsubscribe();
      startButton.removeEventListener("click", handleStart);
      buildButton.removeEventListener("click", handleBuild);

      if (muteButton) {
        muteButton.removeEventListener("click", handleMute);
      }

      for (const { button, handler } of devButtons) {
        button.removeEventListener("click", handler);
      }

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
