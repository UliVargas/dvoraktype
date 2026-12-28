<script lang="ts">
  import type { PageProps } from "./$types";
  import LessonContainer from "./LessonContainer.svelte";

  let { data }: PageProps = $props();
</script>

<!-- Going to another lesson keeps this page mounted: the key starts it afresh -->
{#key data.lesson.id}
  <LessonContainer
    lesson={data.lesson}
    isLocked={data.isLocked}
    firstExercise={data.firstExercise}
  />
{/key}
