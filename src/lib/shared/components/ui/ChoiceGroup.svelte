<script lang="ts">
  interface Props {
    legend: string;
    name: string;
    // The first one starts chosen
    options: readonly { value: string; label: string }[];
  }

  let { legend, name, options }: Props = $props();
</script>

<fieldset>
  <legend class="mb-2 font-bold text-surface-dark">{legend}</legend>
  <div class="grid sm:grid-cols-3 gap-3">
    {#each options as { value, label }, index (value)}
      <label
        class="brutal-control relative flex items-center justify-center min-h-12 px-3 text-sm font-bold text-center has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
      >
        <input
          type="radio"
          {name}
          {value}
          defaultChecked={index === 0}
          required
          class="sr-only"
        />
        {label}
      </label>
    {/each}
  </div>
</fieldset>
