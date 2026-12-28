<script lang="ts">
  import Lock from "@lucide/svelte/icons/lock";
  import Target from "@lucide/svelte/icons/target";
  import Gauge from "@lucide/svelte/icons/gauge";
  import type { LessonStatus } from "../lesson-rules";
  import type { Lesson } from "../lesson-types";

  interface Props {
    lesson: Lesson;
    status: LessonStatus;
    best?: { bestWpm: number; bestAccuracy: number };
  }

  let { lesson, status, best }: Props = $props();

  const isLocked = $derived(status === "locked");

  const STATUS_CLASS: Record<LessonStatus, string> = {
    locked:
      "border-border/45 bg-surface-muted text-surface-dark/74 cursor-not-allowed",
    available: "border-border bg-surface-card",
    "in-progress": "border-state-warning bg-state-warning/15",
    completed: "border-state-success bg-state-correct/20",
  };
  const PRESSABLE =
    "shadow-brutal hover:translate-0.5 hover:shadow-brutal-sm active:translate-1 active:shadow-brutal-pressed";
</script>

{#snippet badge(text: string, ground: string)}
  <span
    class={[
      "absolute -top-2 -right-2 text-primary-foreground border-2 border-border text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-brutal-sm shadow-brutal rotate-3 z-10",
      ground,
    ]}
  >
    {text}
  </span>
{/snippet}

<!-- A link, so it works before the page's code has loaded. A locked lesson is a disabled link. -->
<svelte:element
  this={isLocked ? "div" : "a"}
  href={isLocked ? undefined : `/leccion/${lesson.id}/`}
  role={isLocked ? "link" : undefined}
  aria-disabled={isLocked ? "true" : undefined}
  class={[
    "flex flex-col h-full border-2 rounded-brutal-sm p-4 sm:p-5 transition-all text-left relative",
    STATUS_CLASS[status],
    !isLocked && PRESSABLE,
  ]}
>
  {#if isLocked}
    <Lock class="absolute top-3 right-3 w-5 h-5" aria-label="Bloqueada" />
  {:else if status === "in-progress"}
    {@render badge("En Progreso", "bg-state-warning")}
  {:else if status === "completed"}
    {@render badge("Completado", "bg-state-success")}
  {/if}

  <div class="flex items-baseline gap-3 mb-1">
    <span class={["font-mono text-2xl font-bold", !isLocked && "text-primary"]}>
      {lesson.id.replace("leccion-", "")}
    </span>
    <h3 class="text-lg font-bold">{lesson.title}</h3>
  </div>

  <p class={["text-sm mb-3", !isLocked && "text-surface-dark/70"]}>
    {lesson.summary ?? lesson.description}
  </p>

  <div class="flex flex-wrap gap-1.5 mb-3">
    {#each lesson.keys as key (key)}
      <span
        class={[
          "inline-flex items-center justify-center min-w-7 h-7 px-2 font-mono text-sm font-bold border-2 rounded-brutal-sm",
          isLocked
            ? "border-border/45"
            : "border-border bg-surface-card shadow-brutal-sm",
        ]}
      >
        {key}
      </span>
    {/each}
  </div>

  {#if status === "completed" && best}
    <div
      class="flex items-center gap-4 pt-2 border-t border-border/40 text-sm text-surface-dark/70"
    >
      <span class="flex items-center gap-1">
        <Gauge class="w-4 h-4 text-primary" aria-hidden="true" />
        <span class="font-mono font-bold">{best.bestWpm}</span> wpm
      </span>
      <span class="flex items-center gap-1">
        <Target class="w-4 h-4 text-state-success" aria-hidden="true" />
        <span class="font-mono font-bold">{best.bestAccuracy}%</span> precisión
      </span>
    </div>
  {/if}
</svelte:element>
