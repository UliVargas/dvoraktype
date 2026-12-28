<script lang="ts">
  import type { TypingSession } from "../typing-session";
  import TypingChar from "./TypingChar.svelte";

  interface Props {
    /** A new session empties the input and takes the focus */
    session: TypingSession;
    onType: (text: string) => void;
  }

  let { session, onType }: Props = $props();

  const id = $props.id();
  const textId = `${id}-text`;

  let input: HTMLInputElement;
  let isComposing = false;
  let isFirstSession = true;

  export function focus() {
    input.focus();
  }

  $effect(() => {
    void session;
    isComposing = false;
    // Keys typed on the server's HTML, before this code ran, count too
    if (isFirstSession) consumeInput();
    else input.value = "";
    isFirstSession = false;
    input.focus();
  });

  // Takes whatever the hidden input holds and types it. The input is the single
  // source of truth and is emptied right away, so a late duplicate event finds
  // nothing to process.
  function consumeInput() {
    const text = input.value;
    if (!text) return;
    input.value = "";
    onType(text);
  }

  // Dead keys and IMEs are handled through composition: text typed while a
  // composition is in progress is provisional and arrives on compositionend.
  // Anything else, including a composed character delivered as plain input,
  // is typed right away.
  function onInput(event: Event) {
    if ((event as InputEvent).isComposing || isComposing) return;
    consumeInput();
  }

  function onCompositionEnd(event: CompositionEvent) {
    isComposing = false;
    // Prefer the composed result when the input doesn't hold it yet
    if (event.data && !input.value) input.value = event.data;
    consumeInput();
  }

  // Screen reader announcements: the current error, or completion
  const announcement = $derived.by(() => {
    const { isFinished, charStates, currentIndex, targetChars, errorChars } =
      session;
    if (isFinished) return "Ejercicio completado.";
    if (charStates[currentIndex] !== "error") return "";
    // The error count makes a repeated mistake produce a new announcement
    return `Error en el carácter ${currentIndex + 1} de ${targetChars.length}: se esperaba «${targetChars[currentIndex]}». Errores: ${errorChars}.`;
  });
</script>

<!-- The keyboard goes to the input; the click is a shortcut to focus it -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
  class="brutal-card p-6 text-2xl md:text-3xl font-mono leading-relaxed tracking-wide focus-within:outline-4 focus-within:outline-primary/60 focus-within:outline-offset-2 relative cursor-text"
  onclick={focus}
>
  <!-- svelte-ignore a11y_autofocus -->
  <input
    bind:this={input}
    type="text"
    class="absolute opacity-0 w-0 h-0 pointer-events-none"
    autofocus
    autocomplete="off"
    autocorrect="off"
    autocapitalize="off"
    spellcheck={false}
    aria-label="Área de escritura"
    aria-describedby={textId}
    onkeydown={(event) => {
      if (event.key === "Tab") event.preventDefault();
    }}
    oncompositionstart={() => (isComposing = true)}
    oncompositionend={onCompositionEnd}
    oninput={onInput}
  />

  <!-- The visual characters are aria-hidden; this is what screen readers read -->
  <p id={textId} class="sr-only">
    Texto a escribir: {session.targetChars.join("")}
  </p>

  <p role="status" aria-live="polite" class="sr-only">{announcement}</p>

  <div class="wrap-break-word select-none" aria-hidden="true">
    {#each session.targetChars as char, index (index)}<TypingChar
        {char}
        state={session.charStates[index]}
        isCurrent={index === session.currentIndex && !session.isFinished}
      />{/each}
  </div>
</div>
