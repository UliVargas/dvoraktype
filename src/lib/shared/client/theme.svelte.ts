import { createContext } from "svelte";

// app.html applies the saved theme before the first paint
export class Theme {
  isDark = $state(false);

  // Call it once mounted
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
