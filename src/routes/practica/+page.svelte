<script lang="ts">
  import Quote from "@lucide/svelte/icons/quote";
  import { untrack } from "svelte";
  import { getKeyboardVisibility } from "#lib/modules/keyboard/client/keyboard-visibility.svelte.ts";
  import { getLayoutPreference } from "#lib/modules/keyboard/client/layout-preference.svelte.ts";
  import KeyboardPanel from "#lib/modules/keyboard/components/KeyboardPanel.svelte";
  import { getLayoutDefinition } from "#lib/modules/keyboard/layout-registry.ts";
  import { getRandomQuote } from "#lib/modules/practice/quotes.ts";
  import { saveResult } from "#lib/modules/typing/client/save-result.ts";
  import { TypingEngine } from "#lib/modules/typing/client/typing-engine.svelte.ts";
  import StatsBar from "#lib/modules/typing/components/StatsBar.svelte";
  import TypingArea from "#lib/modules/typing/components/TypingArea.svelte";
  import type { TypingStats } from "#lib/modules/typing/typing-types.ts";
  import PageTitle from "#lib/shared/components/layout/PageTitle.svelte";
  import Alert from "#lib/shared/components/ui/Alert.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const preference = getLayoutPreference();
  const keyboard = getKeyboardVisibility();
  const { layout } = $derived(getLayoutDefinition(preference.variant));

  // Replaced as a whole, so the same phrase twice in a row also starts afresh
  let quote = $state.raw(untrack(() => data.firstQuote));
  const engine = $derived(new TypingEngine(quote.text, finish));

  let typingArea = $state<TypingArea>();
  // The finished phrase's stats stay until the next one gets its first key
  let lastStats = $state.raw<TypingStats | null>(null);
  let saveError = $state<string>();
  let saving: Promise<string | undefined> | undefined;

  async function finish(stats: TypingStats) {
    lastStats = stats;
    saveError = undefined;
    quote = { ...getRandomQuote("es") };

    const current = saveResult("/api/practice/results", {
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      elapsedTime: stats.elapsedTime,
    });
    saving = current;
    const error = await current;
    // Only the latest save decides the alert, even if an older one ends later
    if (saving === current) saveError = error;
  }
</script>

<div class="w-full animate-fade-in">
  <PageTitle title="Práctica Libre" />

  <details
    class="bg-surface-card border-2 border-border px-4 py-2.5 rounded-brutal-sm shadow-brutal-sm text-sm leading-relaxed mb-4"
  >
    <summary class="cursor-pointer font-bold">
      Modo Continuo: escribe a tu propio ritmo.
    </summary>
    <p class="mt-2 text-surface-dark/80">
      Al terminar una frase, cargaremos la siguiente automáticamente para que no
      rompas tu flujo. Tus estadísticas se muestran en tiempo real y se guardan
      al terminar cada frase.
    </p>
  </details>

  <TypingArea
    bind:this={typingArea}
    session={engine.session}
    onType={(typed) => engine.type(typed)}
  />
  <p
    class="mt-3 mb-4 text-right text-surface-dark/70 font-medium italic flex items-center justify-end gap-2 text-sm"
  >
    <Quote class="w-4 h-4 shrink-0 opacity-50" aria-hidden="true" />
    {quote.source}
  </p>

  <StatsBar stats={engine.stats ?? lastStats} />
  {#if saveError}
    <div class="mt-4"><Alert message={saveError} /></div>
  {/if}

  <KeyboardPanel
    {layout}
    targetChar={engine.nextChar}
    isVisible={keyboard.isVisible}
    onToggle={() => {
      keyboard.toggle();
      typingArea?.focus();
    }}
  />
</div>
