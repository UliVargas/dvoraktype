<script lang="ts">
  import type { Snippet } from "svelte";
  import LogoIcon from "./LogoIcon.svelte";

  interface Props {
    pathname: string;
    /** Layout selector and theme toggle */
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
      label: "Práctica Libre",
      isCurrent: pathname.startsWith("/practica"),
    },
    {
      href: "/sugerencias/",
      label: "Sugerencias",
      isCurrent: pathname.startsWith("/sugerencias"),
    },
  ]);
</script>

<!-- On a phone: logo and controls in the first row, the links in the second.
     A phone on its side is too short to give up the rows a fixed bar takes. -->
<header
  class="sticky top-0 z-40 [@media(max-height:480px)]:static border-b-2 border-border bg-surface-card"
>
  <div
    class="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-4 flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-4 sm:gap-y-4"
  >
    <a
      href="/"
      aria-label="DvorakType, inicio"
      class="mr-auto flex items-center gap-2 sm:gap-3 group"
    >
      <span
        class="w-10 h-10 bg-primary rounded-brutal border-2 border-border shadow-brutal-sm flex items-center justify-center transition-all group-hover:translate-x-px group-hover:translate-y-px group-hover:shadow-brutal-pressed"
      >
        <LogoIcon class="w-5 h-5 text-primary-foreground" />
      </span>
      <span class="max-[359px]:hidden">
        <span
          class="block text-base min-[390px]:text-xl font-extrabold tracking-tight text-surface-dark leading-none"
        >
          Dvorak<span class="text-primary">Type</span>
        </span>
        <span class="hidden sm:block text-xs text-surface-dark/60 font-medium">
          Domina el Teclado Dvorak
        </span>
      </span>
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
            "text-xs min-[360px]:text-[13px] min-[380px]:text-sm font-bold whitespace-nowrap transition-all px-1 min-[360px]:px-1.5 min-[380px]:px-3 py-1.5 rounded-brutal-sm border-2",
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
