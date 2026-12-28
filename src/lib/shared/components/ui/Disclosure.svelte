<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import type { Snippet } from "svelte";

  interface Props {
    summary: string;
    children: Snippet;
  }

  let { summary, children }: Props = $props();
</script>

<details
  class="group bg-surface-card border-2 border-border rounded-brutal-sm shadow-brutal-sm text-sm leading-relaxed mb-4"
>
  <summary
    class="flex items-center justify-between gap-3 px-4 py-2.5 cursor-pointer font-bold list-none [&::-webkit-details-marker]:hidden"
  >
    {summary}
    <ChevronDown
      class="w-4 h-4 shrink-0 group-open:rotate-180"
      aria-hidden="true"
    />
  </summary>
  <p class="px-4 pb-3 text-surface-dark/80">{@render children()}</p>
</details>
