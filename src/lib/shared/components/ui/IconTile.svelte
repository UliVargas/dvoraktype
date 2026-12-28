<script lang="ts">
  import type { LucideIcon } from "@lucide/svelte";

  interface Props {
    Icon: LucideIcon;
    tone: "primary" | "success" | "warning";
  }

  let { Icon, tone }: Props = $props();

  const GROUND = {
    primary: "bg-primary",
    success: "bg-state-success",
    warning: "bg-state-warning",
  };
</script>

<span
  class={[
    "brutal-border inline-flex items-center justify-center w-16 h-16 shadow-brutal-sm text-ink",
    GROUND[tone],
  ]}
  aria-hidden="true"
>
  <Icon class="w-8 h-8" />
</span>
