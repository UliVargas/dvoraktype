<script lang="ts">
  import type { KeyboardLayout } from "../keyboard-types";
  import Keyboard from "./Keyboard.svelte";

  interface Props {
    layout: KeyboardLayout;
    targetChar?: string;
    isVisible: boolean;
    onToggle: () => void;
  }

  let { layout, targetChar, isVisible, onToggle }: Props = $props();
</script>

<div class="mt-5 mb-3 flex items-center justify-between gap-4">
  <p class="brutal-label flex items-center gap-2">
    <span class="w-2 h-2 rounded-full bg-state-success animate-pulse"></span>
    {layout.name}
  </p>
  <button
    type="button"
    onclick={onToggle}
    class="brutal-control inline-flex items-center min-h-9 px-3 text-sm font-bold"
  >
    {isVisible ? "Ocultar teclado" : "Mostrar teclado"}
  </button>
</div>
{#if isVisible}
  <!-- app.css hides it before the page's code runs when the visitor had hidden it -->
  <div data-keyboard-panel>
    <Keyboard {layout} {targetChar} />
  </div>
{/if}
