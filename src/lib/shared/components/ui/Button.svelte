<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  interface Props extends HTMLButtonAttributes {
    variant?: "primary" | "secondary";
    // Makes it a link that looks like a button
    href?: string;
    children: Snippet;
  }

  let {
    variant = "primary",
    type = "button",
    href,
    class: className,
    children,
    ...rest
  }: Props = $props();

  const classes = $derived([
    "brutal-btn inline-flex items-center justify-center gap-2 min-h-13 px-6 py-3",
    variant === "primary"
      ? "bg-primary text-primary-foreground"
      : "bg-surface-card text-surface-dark",
    className,
  ]);
</script>

{#if href}
  <a {href} class={classes}>{@render children()}</a>
{:else}
  <button {type} class={classes} {...rest}>{@render children()}</button>
{/if}
