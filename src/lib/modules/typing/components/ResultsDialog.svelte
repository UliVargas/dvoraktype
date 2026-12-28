<script lang="ts">
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import RefreshCw from "@lucide/svelte/icons/refresh-cw";
  import Trophy from "@lucide/svelte/icons/trophy";
  import Alert from "../../../shared/components/ui/Alert.svelte";
  import Button from "../../../shared/components/ui/Button.svelte";
  import type { TypingStats } from "../typing-types";
  import StatsBar from "./StatsBar.svelte";

  interface Props {
    passed: boolean;
    stats: TypingStats;
    nextLabel: string;
    /** Set when saving the result failed, so the visitor knows it wasn't kept */
    saveError?: string;
    onRetry: () => void;
    onNext: () => void;
  }

  let { passed, stats, nextLabel, saveError, onRetry, onNext }: Props =
    $props();

  const id = $props.id();
  const titleId = `${id}-title`;

  const buttons = (dialog: HTMLElement) => [
    ...dialog.querySelectorAll<HTMLElement>("button"),
  ];

  // The primary action is the last one: "next" when passed, otherwise "retry"
  const focusPrimary = (dialog: HTMLElement) => buttons(dialog).at(-1)?.focus();

  // Modal dialog (WAI-ARIA APG): Tab stays inside, and Escape retries the
  // exercise, which closes the dialog and returns to the typing area.
  function onKeyDown(event: KeyboardEvent & { currentTarget: HTMLElement }) {
    if (event.key === "Escape") return onRetry();
    if (event.key !== "Tab") return;
    event.preventDefault();
    const list = buttons(event.currentTarget);
    const current = list.indexOf(document.activeElement as HTMLElement);
    const step = event.shiftKey ? -1 : 1;
    list.at((current + step) % list.length)?.focus();
  }
</script>

<div
  class="fixed inset-0 z-50 flex overflow-y-auto p-4 bg-surface-dark/40 backdrop-blur-sm animate-fade-in"
>
  <div
    {@attach focusPrimary}
    role="dialog"
    aria-modal="true"
    aria-labelledby={titleId}
    tabindex="-1"
    class="max-w-md w-full m-auto focus:outline-none"
    onkeydown={onKeyDown}
  >
    <div class={["brutal-card p-6 bg-surface", !passed && "animate-shake"]}>
      <div class="text-center mb-6">
        <div
          class={[
            "inline-flex items-center justify-center w-16 h-16 rounded-full border-4 brutal-border mb-4",
            passed
              ? "bg-state-success text-white"
              : "bg-state-warning text-[#1a1a1a]",
          ]}
          aria-hidden="true"
        >
          {#if passed}
            <Trophy class="w-8 h-8" />
          {:else}
            <RefreshCw class="w-8 h-8" />
          {/if}
        </div>
        <h2 id={titleId} class="text-3xl font-black mb-2">
          {passed ? "¡Excelente!" : "Casi lo logras"}
        </h2>
        <p class="font-medium text-surface-dark/70">
          {passed
            ? "Has superado los requisitos de este ejercicio."
            : "Sigue practicando para alcanzar la velocidad y precisión requerida."}
        </p>
      </div>

      {#if saveError}
        <div class="mb-4"><Alert message={saveError} /></div>
      {/if}

      <StatsBar {stats} />

      <div class="mt-8 flex flex-col sm:flex-row gap-4">
        <Button
          variant={passed ? "secondary" : "primary"}
          class="flex-1"
          onclick={onRetry}
        >
          <RefreshCw class="w-5 h-5" aria-hidden="true" /> Reintentar
        </Button>
        {#if passed}
          <Button class="flex-1 border-4" onclick={onNext}>
            <span class="font-black">{nextLabel}</span>
            <ArrowRight class="w-6 h-6 stroke-3" aria-hidden="true" />
          </Button>
        {/if}
      </div>
    </div>
  </div>
</div>
