<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  interface Props extends HTMLButtonAttributes {
    variant?: "primary" | "secondary";
    children: Snippet;
  }

  let {
    variant = "primary",
    type = "button",
    class: className,
    children,
    ...rest
  }: Props = $props();
</script>

<button
  {type}
  class={[
    "brutal-btn inline-flex items-center justify-center gap-2 px-7 py-3.5 text-lg font-semibold",
    variant === "primary"
      ? "bg-primary text-primary-foreground"
      : "bg-surface-card text-surface-dark",
    className,
  ]}
  {...rest}
>
  {@render children()}
</button>
