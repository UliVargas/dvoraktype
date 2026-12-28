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
  class="brutal-control relative flex items-center w-16 h-11 sm:h-9 shrink-0"
  aria-label="Cambiar tema"
>
  <span
    class={[
      "ml-1 w-6 h-6 rounded-sm border-2 border-border bg-primary transition-transform duration-200 ease-out flex items-center justify-center text-primary-foreground",
      isDark ? "translate-x-7" : "translate-x-0",
    ]}
  >
    {#if isDark}<Moon class="w-4 h-4" />{:else}<Sun class="w-4 h-4" />{/if}
  </span>
</button>
