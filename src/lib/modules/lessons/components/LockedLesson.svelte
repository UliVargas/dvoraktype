<script lang="ts">
  import type { Lesson } from "../lesson-types";

  let { previous }: { previous?: Lesson } = $props();
</script>

<div class="brutal-card p-6 space-y-4">
  <p class="font-bold">Esta lección está bloqueada.</p>
  <p class="text-surface-dark/80">
    Completa la lección anterior para desbloquearla.
  </p>
  {#if previous}
    <a
      href="/leccion/{previous.id}/"
      class="inline-block font-bold text-primary underline"
    >
      Ir a «{previous.title}»
    </a>
  {/if}
</div>
