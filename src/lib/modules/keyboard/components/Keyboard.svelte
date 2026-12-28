<script lang="ts">
  import { SvelteSet } from "svelte/reactivity";
  import type { KeyboardLayout } from "../keyboard-types";
  import { keysToPress } from "../keys-to-press";
  import { getLayoutDefinition } from "../layout-registry";
  import Keycap from "./Keycap.svelte";

  interface Props {
    layout: KeyboardLayout;
    /** Character to type now; its keys are filled with their finger's colour */
    targetChar?: string;
  }

  let { layout, targetChar = "" }: Props = $props();

  const pressed = new SvelteSet<string>();
  const targets = $derived(keysToPress(layout.variant, targetChar));
  const rows = $derived([
    layout.rows.number,
    layout.rows.top,
    layout.rows.home,
    layout.rows.bottom,
    layout.rows.space,
  ]);

  // Characters this layout only types through OS combinations (AltGr/Option)
  const isUnsupported = $derived(
    getLayoutDefinition(layout.variant).unsupportedChars.includes(targetChar),
  );

  const HANDS = [
    [
      ["bg-finger-left-pinky", "Meñique izq."],
      ["bg-finger-left-ring", "Anular izq."],
      ["bg-finger-left-middle", "Medio izq."],
      ["bg-finger-left-index", "Índice izq."],
    ],
    [
      ["bg-finger-right-index", "Índice der."],
      ["bg-finger-right-middle", "Medio der."],
      ["bg-finger-right-ring", "Anular der."],
      ["bg-finger-right-pinky", "Meñique der."],
    ],
  ];
</script>

<svelte:document
  onkeydown={(event) => pressed.add(event.code)}
  onkeyup={(event) => pressed.delete(event.code)}
/>

<div class="brutal-card w-full px-1.5 py-2.5 sm:p-4 bg-surface-muted">
  <p
    class={isUnsupported
      ? "mb-3 text-sm font-bold text-surface-dark/80"
      : "sr-only"}
    aria-live="polite"
  >
    {#if isUnsupported}
      «{targetChar}» no tiene una tecla directa en {layout.name}: escríbelo con
      la combinación de tu sistema (AltGr u Option).
    {/if}
  </p>
  <div class="@container">
    <!-- The bottom row is the widest one: 11 keys and two Shifts, with 12 gaps -->
    <div class="[--unit:min(48px,calc((100cqw-36px)/13.5))]">
      {#each rows as row, index (index)}
        <div
          class="flex justify-center gap-[3px] @min-[850px]:gap-2 mb-1 @min-[850px]:mb-2"
        >
          {#each row as key (key.code)}
            <Keycap
              {key}
              target={targets.get(key.code)}
              isPressed={pressed.has(key.code)}
            />
          {/each}
        </div>
      {/each}
    </div>
  </div>

  <div
    class="mt-3 sm:mt-4 flex flex-wrap justify-center gap-x-2.5 gap-y-1.5 sm:gap-4 text-[11px] sm:text-xs font-mono font-bold uppercase text-surface-dark/70"
  >
    {#each HANDS as fingers, hand (hand)}
      {#if hand > 0}<span class="hidden sm:block w-4"></span>{/if}
      {#each fingers as [color, name] (name)}
        <span class="flex items-center gap-1.5 sm:gap-2">
          <span class={["w-3 h-3 border-2 border-border rounded-full", color]}
          ></span>
          {name}
        </span>
      {/each}
    {/each}
  </div>
</div>
