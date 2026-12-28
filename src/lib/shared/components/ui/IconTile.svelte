<script lang="ts">
  import type { LucideIcon } from "@lucide/svelte";

  interface Props {
    Icon: LucideIcon;
    tone: "primary" | "success" | "warning";
  }

  let { Icon, tone }: Props = $props();

  const TONE_CLASS = {
    primary: "bg-primary text-primary-foreground",
    success: "bg-state-success text-ink",
    warning: "bg-state-warning text-ink",
  };
</script>

<span
  class={[
    "brutal-border inline-flex items-center justify-center w-16 h-16 shadow-brutal-sm",
    TONE_CLASS[tone],
  ]}
  aria-hidden="true"
>
  <Icon class="w-8 h-8" />
</span>
