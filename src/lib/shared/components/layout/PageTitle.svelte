<script lang="ts">
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";

  interface Props {
    title: string;
    subtitle?: string;
  }

  let { title, subtitle }: Props = $props();
</script>

<div
  class="flex flex-col sm:flex-row sm:items-center justify-between gap-x-4 gap-y-2 mb-4"
>
  <a
    href="/"
    class="self-start sm:self-auto flex items-center gap-2 text-surface-dark/70 hover:text-surface-dark font-bold transition-colors"
  >
    <ArrowLeft class="w-5 h-5 shrink-0" aria-hidden="true" />
    Volver a lecciones
  </a>
  <div class="sm:text-right">
    <h1 class="text-2xl font-black">{title}</h1>
    {#if subtitle}
      <p class="text-sm font-medium text-surface-dark/70">{subtitle}</p>
    {/if}
  </div>
</div>
