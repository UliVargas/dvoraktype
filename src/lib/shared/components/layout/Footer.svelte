<script lang="ts">
  import Heart from "@lucide/svelte/icons/heart";
</script>

<footer class="border-t-2 border-border bg-surface-card py-6 mt-8">
  <div
    class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center text-sm text-surface-dark/70 font-medium gap-4"
  >
    <p>
      <span class="font-bold text-surface-dark">DvorakType</span>: aprende a
      escribir en Dvorak en español
    </p>
    <div
      class="flex flex-wrap gap-4 items-center justify-center md:justify-end"
    >
      <a href="/sugerencias/" class="brutal-link"> Buzón de sugerencias </a>
      <span>
        Hecho con
        <Heart
          class="inline w-4 h-4 -mt-0.5 fill-state-error text-surface-dark"
          aria-hidden="true"
        />
        <span class="sr-only">cariño</span>
        por
        <a
          href="https://github.com/ulivargas"
          target="_blank"
          rel="noopener noreferrer"
          class="brutal-link"
        >
          Ulises Vargas
        </a>
      </span>
    </div>
  </div>
</footer>
