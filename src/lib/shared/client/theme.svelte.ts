import { createContext } from "svelte";

/** Light or dark theme. The script in app.html applies the saved one before the first paint. */
export class Theme {
  isDark = $state(false);

  /** Reads what app.html decided; call it once mounted. */
  sync() {
    this.isDark = document.documentElement.classList.contains("dark");
  }

  toggle() {
    this.isDark = !this.isDark;
    document.documentElement.classList.toggle("dark", this.isDark);
    try {
      localStorage.setItem("theme", this.isDark ? "dark" : "light");
    } catch {
      // Storage can be blocked; the theme still applies to this visit
    }
  }
}

export const [getTheme, setTheme] = createContext<Theme>();
