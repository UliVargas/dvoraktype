<script lang="ts">
  import type { FingerName, KeyDef } from "../keyboard-types";

  interface Props {
    key: KeyDef;
    /** Finger that has to press this key now, if it is one of the next ones */
    target?: FingerName;
    isPressed: boolean;
  }

  let { key, target, isPressed }: Props = $props();

  // Whole class names, so Tailwind finds them
  const FINGER_GROUND: Record<FingerName, string> = {
    "left-pinky": "bg-finger-left-pinky",
    "left-ring": "bg-finger-left-ring",
    "left-middle": "bg-finger-left-middle",
    "left-index": "bg-finger-left-index",
    "right-index": "bg-finger-right-index",
    "right-middle": "bg-finger-right-middle",
    "right-ring": "bg-finger-right-ring",
    "right-pinky": "bg-finger-right-pinky",
    thumb: "bg-finger-thumb",
    none: "bg-surface-muted",
  };
  const FINGER_EDGE: Record<FingerName, string> = {
    "left-pinky": "border-b-finger-left-pinky",
    "left-ring": "border-b-finger-left-ring",
    "left-middle": "border-b-finger-left-middle",
    "left-index": "border-b-finger-left-index",
    "right-index": "border-b-finger-right-index",
    "right-middle": "border-b-finger-right-middle",
    "right-ring": "border-b-finger-right-ring",
    "right-pinky": "border-b-finger-right-pinky",
    thumb: "border-b-finger-thumb",
    none: "border-b-surface-dark/20",
  };

  const isStructural = $derived(key.finger === "none");
  const isShift = $derived(key.code.startsWith("Shift"));
</script>

<!-- Compact below the width of the full keyboard: --unit comes from Keyboard.svelte -->
<div
  data-code={key.code}
  data-target={target}
  class={[
    "relative flex-col items-center justify-center font-mono select-none",
    "border-2 border-b-4 border-border rounded-brutal-sm",
    "h-9 @min-[850px]:h-12 w-(--compact-width) @min-[850px]:w-(--full-width)",
    "transition-transform duration-75 ease-out",
    isStructural && !isShift ? "hidden @min-[850px]:flex" : "flex",
    isPressed && "translate-y-0.5 shadow-brutal-pressed",
    target
      ? // #1a1a1a: dark text on every finger colour, in both themes
        [
          FINGER_GROUND[target],
          "text-[#1a1a1a] border-b-border shadow-brutal-sm",
        ]
      : [
          FINGER_EDGE[key.finger],
          isStructural
            ? "bg-surface-muted/50 text-surface-dark/70"
            : "bg-surface-card",
        ],
  ]}
  style:--compact-width="calc(var(--unit) * {Math.min(
    key.widthMultiplier,
    isShift ? 1.25 : 6,
  )})"
  style:--full-width="{key.widthMultiplier * 48}px"
>
  {#if key.shiftKey}
    <span
      class="hidden @min-[850px]:block text-sm font-bold leading-none opacity-90 pb-0.5"
    >
      {key.shiftKey}
    </span>
  {/if}
  {#if isShift}
    <span
      class="@min-[850px]:hidden leading-none font-black"
      aria-hidden="true"
    >
      ⇧
    </span>
  {/if}
  <span
    class={[
      "leading-none font-black",
      isStructural
        ? "text-sm"
        : [
            "text-[15px]",
            key.shiftKey ? "@min-[850px]:text-lg" : "@min-[850px]:text-xl",
          ],
      isShift && "hidden @min-[850px]:block",
    ]}
  >
    {key.key.trim()}
  </span>
</div>
