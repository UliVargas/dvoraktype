<script lang="ts">
  let { message, id }: { message: string; id?: string } = $props();
</script>

<p
  {id}
  role="alert"
  class="border-2 border-border rounded-brutal-sm bg-state-warning p-3 font-bold text-ink"
>
  {message}
</p>
