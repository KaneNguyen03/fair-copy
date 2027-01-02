import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import type { Shelf } from "./desk/kept.ts";
import "./styles/tokens.css";
import "./styles/site.css";
import "./styles/queue.css";
import "./styles/paper.css";
import "./styles/scorecard.css";
import "./styles/gallery.css";

const container = document.getElementById("root");
if (container === null) {
  throw new Error("index.html has no element with the id root");
}

const shelfHere = (): Shelf | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};
const shelf = shelfHere();

const onHash = (changed: () => void): (() => void) => {
  window.addEventListener("hashchange", changed);
  return () => {
    window.removeEventListener("hashchange", changed);
  };
};

const Site = () => (
  <App
    hash={useSyncExternalStore(onHash, () => window.location.hash)}
    shelf={shelf}
  />
);

createRoot(container).render(
  <StrictMode>
    <Site />
  </StrictMode>,
);
