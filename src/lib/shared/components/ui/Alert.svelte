<script lang="ts">
  let { message }: { message: string } = $props();
</script>

<!-- #1a1a1a, not text-surface-dark: that token is light in the dark theme and the ground stays yellow -->
<p
  role="alert"
  class="border-2 border-border rounded-brutal-sm bg-state-warning p-3 font-bold text-[#1a1a1a]"
>
  {message}
</p>
