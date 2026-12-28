<script lang="ts">
  import type { Snippet } from "svelte";
  import Logo from "./Logo.svelte";

  interface Props {
    pathname: string;
    controls: Snippet;
  }

  let { pathname, controls }: Props = $props();

  const links = $derived([
    {
      href: "/",
      label: "Aprendizaje",
      isCurrent: pathname === "/" || pathname.startsWith("/leccion"),
    },
    {
      href: "/practica/",
      label: "Práctica libre",
      isCurrent: pathname.startsWith("/practica"),
    },
    {
      href: "/sugerencias/",
      label: "Sugerencias",
      isCurrent: pathname.startsWith("/sugerencias"),
    },
  ]);
</script>

<!-- Not fixed on a phone on its side: it is too short to give up those rows -->
<header
  class="sticky top-0 z-40 [@media(max-height:480px)]:static border-b-2 border-border bg-surface-card"
>
  <div
    class="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 sm:py-4 flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-4 sm:gap-y-4"
  >
    <a href="/" aria-label="DvorakType, inicio" class="mr-auto group">
      <Logo />
    </a>

    <nav
      aria-label="Principal"
      class="order-last w-full flex items-center justify-between sm:order-0 sm:w-auto sm:gap-4"
    >
      {#each links as { href, label, isCurrent } (href)}
        <a
          {href}
          aria-current={isCurrent ? "page" : undefined}
          class={[
            "text-xs min-[360px]:text-[13px] min-[380px]:text-sm font-bold whitespace-nowrap transition-all flex items-center min-h-11 sm:min-h-9 px-1 min-[360px]:px-1.5 min-[380px]:px-3 rounded-brutal-sm border-2",
            isCurrent
              ? "bg-primary text-primary-foreground border-border shadow-brutal-sm"
              : "text-surface-dark/70 border-transparent hover:border-border hover:bg-surface-muted",
          ]}
        >
          {label}
        </a>
      {/each}
    </nav>

    <div class="flex items-center gap-2 sm:gap-4">
      {@render controls()}
    </div>
  </div>
</header>
