import type { MatchOutcome } from "../game/matchOutcome";

export interface MatchOverlayCopy {
  title: string;
  message: string;
}

export function getMatchOverlayCopy(outcome: MatchOutcome): MatchOverlayCopy {
  if (outcome === "victory") {
    return {
      title: "Victory",
      message: "The castle stands.",
    };
  }

  return {
    title: "Defeat",
    message: "The castle has fallen.",
  };
}

export interface MatchOverlayOptions {
  onRestart: () => void;
}

export interface MatchOverlay {
  show: (outcome: MatchOutcome) => void;
  hide: () => void;
  dispose: () => void;
}

export function createMatchOverlay({
  onRestart,
}: MatchOverlayOptions): MatchOverlay {
  const overlay = document.createElement("div");
  overlay.className = "match-overlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "match-overlay-title");
  overlay.setAttribute("aria-describedby", "match-overlay-message");

  const panel = document.createElement("div");
  panel.className = "match-overlay__panel";

  const title = document.createElement("h2");
  title.id = "match-overlay-title";
  title.className = "match-overlay__title";

  const message = document.createElement("p");
  message.id = "match-overlay-message";
  message.className = "match-overlay__message";

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.className = "match-overlay__restart";
  restartButton.textContent = "Restart";

  panel.append(title, message, restartButton);
  overlay.append(panel);
  document.body.append(overlay);

  const handleRestart = (): void => {
    onRestart();
  };
  restartButton.addEventListener("click", handleRestart);

  return {
    show: (outcome) => {
      const copy = getMatchOverlayCopy(outcome);
      title.textContent = copy.title;
      message.textContent = copy.message;
      overlay.hidden = false;
      restartButton.focus();
    },
    hide: () => {
      overlay.hidden = true;
    },
    dispose: () => {
      restartButton.removeEventListener("click", handleRestart);
      overlay.remove();
    },
  };
}
