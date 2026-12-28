<script lang="ts">
  import { page } from "$app/state";
  import { getLayoutPreference } from "#lib/modules/keyboard/client/layout-preference.svelte.ts";
  import Keyboard from "#lib/modules/keyboard/components/Keyboard.svelte";
  import {
    LAYOUT_VARIANT_IDS,
    getLayoutDefinition,
  } from "#lib/modules/keyboard/layout-registry.ts";
  import LessonCard from "#lib/modules/lessons/components/LessonCard.svelte";
  import { lessons } from "#lib/modules/lessons/lesson-catalog.ts";
  import {
    lessonForLayout,
    lessonNumber,
    lessonStatus,
    whereToStart,
  } from "#lib/modules/lessons/lesson-rules.ts";
  import ProgressBar from "#lib/shared/components/ui/ProgressBar.svelte";
  import { siteJsonLd } from "#lib/shared/seo.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const preference = getLayoutPreference();
  const definition = $derived(getLayoutDefinition(preference.variant));

  const menuLabels = LAYOUT_VARIANT_IDS.map(
    (id) => getLayoutDefinition(id).menuLabel,
  );
  const layoutNames = `${menuLabels.slice(0, -1).join(", ")} o ${menuLabels.at(-1)}`;

  const completed = $derived(
    lessons.filter((lesson) => data.progress[lesson.id]?.completed).length,
  );

  const start = $derived.by(() => {
    const next = whereToStart(data.progress);
    if (!next) return { href: "/practica/", label: "Ir a Práctica Libre" };
    return {
      href: `/leccion/${next.lessonId}/`,
      label: `${next.isNew ? "Empezar" : "Continuar"} la lección ${lessonNumber(next.lessonId)}`,
    };
  });
</script>

<svelte:head>
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- our own constants, with < escaped -->
  {@html `<script type="application/ld+json">${siteJsonLd(page.url.origin)}</` +
    "script>"}
</svelte:head>

<div class="space-y-10 animate-fade-in">
  <div
    class="brutal-card bg-surface px-2 py-4 sm:p-8 flex flex-col items-center"
  >
    <h1
      class="text-3xl md:text-4xl font-black text-surface-dark mb-4 text-center tracking-tight"
    >
      Bienvenido a Dvorak<span class="text-primary">Type</span>
    </h1>
    <p
      class="text-sm md:text-base text-surface-dark/80 mb-6 max-w-3xl text-center font-medium"
    >
      Domina el teclado más ergonómico del mundo. Elige arriba la misma
      distribución que tienes configurada en tu sistema ({layoutNames}) para que
      el teclado en pantalla y las lecciones muestren tus teclas.
    </p>
    <a
      href={start.href}
      class="brutal-btn mb-6 inline-flex items-center justify-center min-h-12 px-6 bg-primary text-primary-foreground font-extrabold!"
    >
      {start.label}
    </a>

    <div class="w-full max-w-[62rem] mb-4">
      <Keyboard layout={definition.layout} />
    </div>
    <p class="text-sm text-surface-dark/80 max-w-3xl text-center">
      <strong>{definition.layout.name}:</strong>
      {definition.config.notes}
    </p>
  </div>

  <div id="learning-path" class="scroll-mt-10">
    <div
      class="flex flex-col md:flex-row items-center justify-between gap-6 mb-6"
    >
      <h2 class="text-2xl font-bold flex items-center gap-3">
        <span class="w-3 h-8 bg-primary inline-block brutal-border"></span>
        Ruta de Aprendizaje
      </h2>

      <div class="w-full md:w-1/2 lg:w-1/3">
        <ProgressBar
          value={Math.round((completed / lessons.length) * 100)}
          label="Completadas: {completed} de {lessons.length}"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each lessons as lesson (lesson.id)}
        <LessonCard
          lesson={lessonForLayout(lesson, preference.variant)}
          status={lessonStatus(lesson.id, data.progress)}
          best={data.progress[lesson.id]}
        />
      {/each}
    </div>
  </div>
</div>
