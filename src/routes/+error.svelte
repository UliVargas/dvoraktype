<script lang="ts">
  import { page } from "$app/state";

  const isMissing = $derived(page.status === 404);
</script>

<div class="flex-1 flex items-center justify-center py-12">
  <div class="brutal-card p-6 sm:p-8 max-w-xl text-center space-y-4">
    <h1 class="text-3xl font-black tracking-tight">
      {isMissing ? "Esta página no existe" : "Algo salió mal"}
    </h1>
    <p class="font-medium text-surface-dark/80">
      {isMissing
        ? "Puede que el enlace esté mal escrito o que la página haya cambiado de sitio."
        : "No pudimos mostrar esta página. Inténtalo de nuevo en unos minutos."}
    </p>
    <a href="/" class="inline-block font-bold text-primary underline">
      Ir a las lecciones
    </a>
  </div>
</div>
