<script lang="ts">
  import Timer from "@lucide/svelte/icons/timer";
  import Target from "@lucide/svelte/icons/target";
  import CircleX from "@lucide/svelte/icons/circle-x";
  import Gauge from "@lucide/svelte/icons/gauge";
  import type { TypingStats } from "../typing-types";

  interface Props {
    stats: Pick<
      TypingStats,
      "wpm" | "accuracy" | "errorChars" | "elapsedTime"
    > | null;
  }

  let { stats }: Props = $props();

  /** Milliseconds as mm:ss */
  function formatTime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
  }

  const items = $derived([
    {
      label: "WPM",
      value: stats?.wpm ?? 0,
      Icon: Gauge,
      iconClass: "text-primary",
      valueClass: "text-primary",
    },
    {
      label: "Precisión",
      value: `${stats?.accuracy ?? 100}%`,
      Icon: Target,
      iconClass: "text-state-success",
    },
    {
      label: "Errores",
      value: stats?.errorChars ?? 0,
      Icon: CircleX,
      iconClass: "text-state-error",
    },
    {
      label: "Tiempo",
      value: formatTime(stats?.elapsedTime ?? 0),
      Icon: Timer,
      iconClass: "text-primary-dark",
    },
  ]);
</script>

<!-- Columns follow the bar's own width: the results dialog is narrow on any screen -->
<div class="@container">
  <div
    class="brutal-card p-4 sm:p-6 grid grid-cols-2 @lg:grid-cols-4 gap-4 sm:gap-6 text-center sm:text-left"
  >
    {#each items as { label, value, Icon, iconClass, valueClass } (label)}
      <div class="flex flex-col sm:flex-row items-center sm:items-start gap-2">
        <Icon
          class={["w-5 h-5 mt-1 shrink-0 hidden sm:block", iconClass]}
          aria-hidden="true"
        />
        <div class="flex flex-col items-center sm:items-start">
          <span class="text-xs text-surface-dark/60 uppercase tracking-wide">
            {label}
          </span>
          <span class={["font-mono text-xl sm:text-lg font-bold", valueClass]}>
            {value}
          </span>
        </div>
      </div>
    {/each}
  </div>
</div>
