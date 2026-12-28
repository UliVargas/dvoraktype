import { createContext } from "svelte";

const KEY = "keyboard";

// app.html hides a keyboard hidden on an earlier visit, before the first paint
export class KeyboardVisibility {
  isVisible = $state(true);

  // Call it once mounted
  sync() {
    this.isVisible = document.documentElement.dataset.keyboard !== "hidden";
  }

  toggle() {
    this.isVisible = !this.isVisible;
    if (this.isVisible) delete document.documentElement.dataset.keyboard;
    else document.documentElement.dataset.keyboard = "hidden";
    try {
      localStorage.setItem(KEY, this.isVisible ? "visible" : "hidden");
    } catch {
      // Storage can be blocked; the choice still applies to this visit
    }
  }
}

export const [getKeyboardVisibility, setKeyboardVisibility] =
  createContext<KeyboardVisibility>();
