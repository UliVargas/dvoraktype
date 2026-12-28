<script lang="ts">
  import Moon from "@lucide/svelte/icons/moon";
  import Sun from "@lucide/svelte/icons/sun";

  interface Props {
    isDark: boolean;
    onToggle: () => void;
  }

  let { isDark, onToggle }: Props = $props();
</script>

<button
  type="button"
  onclick={onToggle}
  class="relative flex items-center w-16 h-8 shrink-0 rounded-brutal-sm border-2 border-border bg-surface-card shadow-brutal-sm cursor-pointer hover:translate-x-px hover:translate-y-px hover:shadow-brutal-pressed transition-all overflow-hidden"
  aria-label="Alternar Tema"
>
  <span
    class={[
      "absolute w-6 h-6 rounded-sm border-2 border-border bg-primary transition-transform duration-200 ease-out flex items-center justify-center text-primary-foreground top-0.5 left-0.5",
      isDark ? "translate-x-8" : "translate-x-0",
    ]}
  >
    {#if isDark}<Moon class="w-4 h-4" />{:else}<Sun class="w-4 h-4" />{/if}
  </span>
</button>
