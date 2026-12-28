/**
 * Index of the menu item that should receive focus for a navigation key, or
 * undefined for keys the menu doesn't handle. `current` is -1 when no item has
 * focus: ArrowDown then goes to the first item and ArrowUp to the last.
 */
export function nextMenuIndex(
  key: string,
  current: number,
  length: number,
): number | undefined {
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return length - 1;
    case "ArrowDown":
      return (current + 1) % length;
    case "ArrowUp":
      return current < 0 ? length - 1 : (current - 1 + length) % length;
    default:
      return undefined;
  }
}
