<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import { nextMenuIndex } from "../../../shared/menu-navigation";
  import type { LayoutVariant } from "../keyboard-types";
  import { LAYOUT_VARIANT_IDS, getLayoutDefinition } from "../layout-registry";

  interface Props {
    current: LayoutVariant;
    onSelect: (variant: LayoutVariant) => void;
  }

  let { current, onSelect }: Props = $props();

  const id = $props.id();
  const triggerId = `${id}-trigger`;
  const menuId = `${id}-menu`;

  let isOpen = $state(false);
  let trigger: HTMLButtonElement;
  const definition = $derived(getLayoutDefinition(current));

  function close() {
    isOpen = false;
    trigger.focus();
  }

  const items = (menu: HTMLElement) => [
    ...menu.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
  ];

  function focusChecked(menu: HTMLElement) {
    items(menu)
      .find((item) => item.ariaChecked === "true")
      ?.focus();
  }

  function onKeyDown(event: KeyboardEvent & { currentTarget: HTMLElement }) {
    if (event.key === "Escape") return close();
    const list = items(event.currentTarget);
    const next = nextMenuIndex(
      event.key,
      list.indexOf(document.activeElement as HTMLElement),
      list.length,
    );
    if (next === undefined) return;
    event.preventDefault(); // these keys would scroll the page
    list[next].focus();
  }
</script>

<!--
  Menu button pattern (WAI-ARIA APG): the trigger toggles a menu of radio items.
  Arrow keys move between items, Escape closes and returns focus to the trigger,
  and the menu closes when focus leaves it. Safari and macOS Firefox don't focus
  buttons on click: the focusable container keeps focus inside the menu, so it
  isn't closed mid-click.
-->
<div
  class="relative"
  tabindex="-1"
  onfocusout={(event) => {
    const next = event.relatedTarget as Node | null;
    if (!next || !event.currentTarget.contains(next)) isOpen = false;
  }}
>
  <button
    bind:this={trigger}
    id={triggerId}
    type="button"
    aria-haspopup="menu"
    aria-expanded={isOpen}
    aria-controls={isOpen ? menuId : undefined}
    onclick={() => (isOpen = !isOpen)}
    class="border-2 border-border shadow-brutal-sm rounded-brutal-sm px-2.5 sm:px-3 py-1.5 text-sm font-bold whitespace-nowrap bg-surface-card text-surface-dark cursor-pointer transition-all hover:translate-x-px hover:translate-y-px hover:shadow-brutal-pressed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary flex items-center justify-between sm:min-w-50"
  >
    <span class="hidden sm:inline">{definition.layout.name}</span>
    <span class="sm:hidden">{definition.menuLabel.replace("Dvorak ", "")}</span>
    <ChevronDown class="w-4 h-4 ml-1.5 shrink-0" aria-hidden="true" />
  </button>

  {#if isOpen}
    <div
      {@attach focusChecked}
      id={menuId}
      role="menu"
      tabindex="-1"
      aria-labelledby={triggerId}
      class="absolute top-full right-0 mt-2 w-full min-w-40 border-2 border-border shadow-brutal rounded-brutal-sm bg-surface-card overflow-hidden z-50 animate-fade-in flex flex-col"
      onkeydown={onKeyDown}
    >
      {#each LAYOUT_VARIANT_IDS as variant (variant)}
        <button
          type="button"
          role="menuitemradio"
          aria-checked={current === variant}
          tabindex={current === variant ? 0 : -1}
          onmousedown={(event) => event.preventDefault()}
          onclick={() => {
            onSelect(variant);
            close();
          }}
          class={[
            "text-left px-3 py-2.5 text-sm font-bold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset transition-colors border-t-2 border-border/20 first:border-t-0",
            current === variant
              ? "bg-primary text-primary-foreground hover:bg-primary-light focus-visible:ring-border"
              : "text-surface-dark hover:bg-surface-muted focus-visible:ring-primary",
          ]}
        >
          {getLayoutDefinition(variant).menuLabel}
        </button>
      {/each}
    </div>
  {/if}
</div>
