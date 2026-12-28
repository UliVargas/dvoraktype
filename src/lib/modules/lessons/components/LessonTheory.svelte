<script lang="ts">
  import { lessonTheory } from "../lesson-rules";
  import type { Lesson } from "../lesson-types";

  let { lesson }: { lesson: Lesson } = $props();

  const theory = $derived(lessonTheory(lesson));
</script>

<details
  class="bg-surface-card border-2 border-border px-4 py-2.5 rounded-brutal-sm shadow-brutal-sm text-sm leading-relaxed mb-4"
>
  <summary class="cursor-pointer font-bold">Teoría: {theory.headline}</summary>
  <p class="mt-2 text-surface-dark/80">{theory.body}</p>
</details>
