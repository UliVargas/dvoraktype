<script lang="ts">
  interface Props {
    /** From 0 to 100 */
    value: number;
    label: string;
  }

  let { value, label }: Props = $props();

  const id = $props.id();
  const labelId = `${id}-label`;
</script>

<div>
  <div
    class="h-4 bg-surface-muted border-2 border-border rounded-brutal-sm overflow-hidden"
  >
    <div
      class="h-full bg-primary transition-[width] duration-300 ease-out"
      style:width="{value}%"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-labelledby={labelId}
    ></div>
  </div>
  <p id={labelId} class="mt-1 text-sm text-surface-dark/70">{label}</p>
</div>
