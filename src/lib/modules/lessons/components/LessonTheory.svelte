<script lang="ts">
  import Disclosure from "../../../shared/components/ui/Disclosure.svelte";
  import { lessonTheory } from "../lesson-rules";
  import type { Lesson } from "../lesson-types";

  let { lesson }: { lesson: Lesson } = $props();

  const theory = $derived(lessonTheory(lesson));
</script>

<Disclosure summary="Teoría: {theory.headline}">{theory.body}</Disclosure>
