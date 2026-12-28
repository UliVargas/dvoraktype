<script lang="ts">
  import "../app.css";
  import { onMount, untrack } from "svelte";
  import { page } from "$app/state";
  import interUrl from "#lib/shared/assets/fonts/inter-latin.woff2?url";
  import monoUrl from "#lib/shared/assets/fonts/jetbrains-mono-latin.woff2?url";
  import {
    KeyboardVisibility,
    setKeyboardVisibility,
  } from "#lib/modules/keyboard/client/keyboard-visibility.svelte.ts";
  import {
    LayoutPreference,
    setLayoutPreference,
  } from "#lib/modules/keyboard/client/layout-preference.svelte.ts";
  import LayoutSelector from "#lib/modules/keyboard/components/LayoutSelector.svelte";
  import { Theme, setTheme } from "#lib/shared/client/theme.svelte.ts";
  import Footer from "#lib/shared/components/layout/Footer.svelte";
  import Header from "#lib/shared/components/layout/Header.svelte";
  import PageHead from "#lib/shared/components/layout/PageHead.svelte";
  import ThemeToggle from "#lib/shared/components/layout/ThemeToggle.svelte";
  import { DEFAULT_DESCRIPTION } from "#lib/shared/seo.ts";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();

  const errorPage = $derived({
    title:
      page.status === 404
        ? "Página no encontrada | DvorakType"
        : "Error | DvorakType",
    description: DEFAULT_DESCRIPTION,
  });

  const theme = setTheme(new Theme());
  const keyboard = setKeyboardVisibility(new KeyboardVisibility());
  const layout = setLayoutPreference(
    new LayoutPreference(untrack(() => data.layoutVariant)),
  );

  onMount(() => {
    theme.sync();
    keyboard.sync();
  });
</script>

<svelte:head>
  <!-- Fetched with the HTML instead of after the stylesheet; same files as @font-face in app.css -->
  {#each [interUrl, monoUrl] as href (href)}
    <link
      rel="preload"
      {href}
      as="font"
      type="font/woff2"
      crossorigin="anonymous"
    />
  {/each}
</svelte:head>
<PageHead page={page.error ? errorPage : page.data.seo} url={page.url} />

<div class="min-h-screen bg-surface flex flex-col">
  <Header pathname={page.url.pathname}>
    {#snippet controls()}
      <LayoutSelector
        current={layout.variant}
        onSelect={(variant) => layout.change(variant)}
      />
      <ThemeToggle isDark={theme.isDark} onToggle={() => theme.toggle()} />
    {/snippet}
  </Header>
  <main
    class="grow flex flex-col max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8"
  >
    {@render children()}
  </main>
  <Footer />
</div>
