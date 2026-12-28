// `current` is -1 when no item has the focus. Undefined for the keys the menu
// doesn't handle.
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
