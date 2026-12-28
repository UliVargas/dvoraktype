<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import { goto } from "$app/navigation";
  import { getKeyboardVisibility } from "#lib/modules/keyboard/client/keyboard-visibility.svelte.ts";
  import { getLayoutPreference } from "#lib/modules/keyboard/client/layout-preference.svelte.ts";
  import KeyboardPanel from "#lib/modules/keyboard/components/KeyboardPanel.svelte";
  import { getLayoutDefinition } from "#lib/modules/keyboard/layout-registry.ts";
  import LessonTheory from "#lib/modules/lessons/components/LessonTheory.svelte";
  import LockedLesson from "#lib/modules/lessons/components/LockedLesson.svelte";
  import { lessons } from "#lib/modules/lessons/lesson-catalog.ts";
  import {
    lessonForLayout,
    meetsLessonGoals,
  } from "#lib/modules/lessons/lesson-rules.ts";
  import type { Lesson } from "#lib/modules/lessons/lesson-types.ts";
  import { saveResult } from "#lib/modules/typing/client/save-result.ts";
  import { TypingEngine } from "#lib/modules/typing/client/typing-engine.svelte.ts";
  import ResultsDialog from "#lib/modules/typing/components/ResultsDialog.svelte";
  import TypingArea from "#lib/modules/typing/components/TypingArea.svelte";
  import type { TypingStats } from "#lib/modules/typing/typing-types.ts";
  import PageTitle from "#lib/shared/components/layout/PageTitle.svelte";

  interface Props {
    lesson: Lesson;
    isLocked: boolean;
    firstExercise: number;
  }

  let { lesson: source, isLocked, firstExercise }: Props = $props();

  const preference = getLayoutPreference();
  const keyboard = getKeyboardVisibility();
  const { layout } = $derived(getLayoutDefinition(preference.variant));

  // Texts, keys and exercise contents for the selected layout
  const lesson = $derived(lessonForLayout(source, preference.variant));
  const position = $derived(lessons.findIndex((l) => l.id === source.id));

  let exerciseIndex = $state(untrack(() => firstExercise));
  let attempt = $state(0);
  const exercise = $derived(lesson.exercises[exerciseIndex]);
  const text = $derived(exercise.content);
  const isLastExercise = $derived(
    exerciseIndex === lesson.exercises.length - 1,
  );

  // A new text or a new attempt starts a new session
  const engine = $derived.by(() => {
    void attempt;
    return new TypingEngine(text, finish);
  });

  let typingArea = $state<TypingArea>();
  let result = $state.raw<TypingStats | null>(null);
  let saveError = $state<string>();
  let saving: Promise<string | undefined> | undefined;
  // The save that "next" is waiting for: a lesson only opens once the one
  // before it is saved
  let leavingAfter = $state.raw<typeof saving>();
  onDestroy(() => (leavingAfter = undefined));

  // A local preview: the server decides what is saved as passed
  const passed = $derived(!!result && meetsLessonGoals(lesson, result));

  async function finish(stats: TypingStats) {
    result = stats;
    saveError = undefined;
    if (passed) void celebrate();

    const current = saveResult("/api/lessons/results", {
      lessonId: lesson.id,
      exerciseId: exercise.id,
      wpm: stats.wpm,
      accuracy: stats.accuracy,
    });
    saving = current;
    const error = await current;
    // Only the latest save decides the alert, even if an older one ends later
    if (saving === current) saveError = error;
  }

  async function celebrate() {
    const confetti = await import("canvas-confetti").then(
      (module) => module.default,
      () => undefined,
    );
    // Only decoration: without it the result shows all the same
    if (!confetti) return;
    void confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#2563eb", "#16a34a", "#eab308", "#000000", "#ffffff"],
      disableForReducedMotion: true,
    });
  }

  function retry() {
    leavingAfter = undefined;
    result = null;
    attempt++;
  }

  async function next() {
    if (!saveError) {
      const awaited = saving;
      leavingAfter = awaited;
      const error = await awaited;
      // They retried or went somewhere else meanwhile
      if (leavingAfter !== awaited) return;
      leavingAfter = undefined;
      // Stay, so they see the alert; pressing again goes on
      if (error) return;
    }

    if (!isLastExercise) {
      exerciseIndex++;
      return retry();
    }
    const following = lessons[position + 1];
    await goto(following ? `/leccion/${following.id}/` : "/");
  }
</script>

<div class="w-full animate-fade-in">
  <PageTitle
    title={lesson.title}
    subtitle={isLocked
      ? undefined
      : `Ejercicio ${exerciseIndex + 1} de ${lesson.exercises.length}`}
  />
  <LessonTheory {lesson} />

  <div
    class="flex gap-4 mb-3 text-sm font-bold uppercase tracking-wider text-surface-dark/60"
  >
    <span>
      Meta WPM: <span class="text-primary">{lesson.requiredWpm}</span>
    </span>
    <span>
      Meta Precisión: <span class="text-primary">
        {lesson.requiredAccuracy}%
      </span>
    </span>
  </div>

  {#if isLocked}
    <LockedLesson previous={lessons[position - 1]} />
  {:else}
    <TypingArea
      bind:this={typingArea}
      session={engine.session}
      onType={(typed) => engine.type(typed)}
    />
    <div class={["transition-opacity duration-300", result && "opacity-30"]}>
      <KeyboardPanel
        {layout}
        targetChar={engine.nextChar}
        isVisible={keyboard.isVisible}
        onToggle={() => {
          keyboard.toggle();
          typingArea?.focus();
        }}
      />
    </div>
  {/if}
</div>

{#if result}
  <ResultsDialog
    {passed}
    stats={result}
    nextLabel={leavingAfter
      ? "Guardando..."
      : isLastExercise
        ? "Completar"
        : "Siguiente"}
    {saveError}
    onRetry={retry}
    onNext={next}
  />
{/if}
