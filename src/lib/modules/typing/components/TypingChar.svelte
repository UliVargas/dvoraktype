<script lang="ts">
  import type { CharState } from "../typing-types";

  interface Props {
    char: string;
    state: CharState;
    isCurrent: boolean;
  }

  let { char, state, isCurrent }: Props = $props();

  const STATE_CLASS: Record<CharState, string> = {
    pending: "text-surface-dark/66",
    correct: "text-state-success font-semibold",
    // Errors are also underlined so they don't rely on color alone
    error: "text-white bg-state-error underline decoration-wavy decoration-2",
  };
</script>

<!-- No whitespace between tags: it would show up inside the text -->
<span
  data-char-state={state}
  class={[
    "relative transition-colors duration-100",
    STATE_CLASS[state],
    char === " " && "inline-block min-w-[1ch] whitespace-pre",
  ]}
>
  {#if char === " " && state === "pending"}<span class="opacity-40">
      ·
    </span>{:else}{char}{/if}{#if isCurrent}<span
      class="absolute left-0 bottom-0 w-full h-1 bg-primary animate-cursor-blink"
    ></span>{/if}
</span>
