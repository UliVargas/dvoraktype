<script lang="ts">
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
  import Lightbulb from "@lucide/svelte/icons/lightbulb";
  import Send from "@lucide/svelte/icons/send";
  import { enhance } from "$app/forms";
  import Alert from "#lib/shared/components/ui/Alert.svelte";
  import Button from "#lib/shared/components/ui/Button.svelte";
  import IconTile from "#lib/shared/components/ui/IconTile.svelte";
  import type { PageProps } from "./$types";

  let { form }: PageProps = $props();

  let isSending = $state(false);
  // The request never got a proper answer (offline, a proxy's error page)
  let isUnsent = $state(false);

  const error = $derived(
    isUnsent
      ? "No pudimos enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo."
      : form && "error" in form
        ? form.error
        : undefined,
  );

  const FIELD =
    "bg-surface border-2 border-border p-3 rounded-brutal-sm font-medium placeholder:text-surface-dark/70";
</script>

<div class="flex-1 flex flex-col items-center justify-center py-12 px-4">
  <div class="max-w-2xl w-full">
    <div class="text-center mb-10">
      <div class="mb-6"><IconTile Icon={Lightbulb} tone="primary" /></div>
      <h1
        class="text-3xl md:text-4xl font-black text-surface-dark tracking-tight mb-4 leading-tight"
      >
        Buzón de Sugerencias
      </h1>
      <p
        class="text-surface-dark/80 font-medium max-w-xl mx-auto leading-relaxed"
      >
        ¿Tienes una idea genial? ¿Encontraste un error? Ayúdanos a mejorar
        DvorakType enviando tus comentarios anónimos directamente al
        desarrollador.
      </p>
    </div>

    <div class="brutal-card p-6 sm:p-8 animate-slide-up">
      {#if form && "success" in form}
        <div class="text-center py-8">
          <div class="mb-4"><IconTile Icon={CircleCheck} tone="success" /></div>
          <h2 class="text-2xl font-black mb-2">¡Mensaje Recibido!</h2>
          <p class="text-surface-dark/70 font-medium">
            Muchísimas gracias por tomarte el tiempo de compartir tus ideas.
            Esto ayuda enormemente a mejorar la aplicación.
          </p>
        </div>
      {:else}
        <form
          method="POST"
          class="flex flex-col gap-6"
          {@attach enhance(() => {
            isSending = true;
            return async ({ result, update }) => {
              // update() would replace the page, and the text, with the error page
              isUnsent = result.type === "error";
              if (!isUnsent) await update();
              isSending = false;
            };
          })}
        >
          <div class="flex flex-col gap-2">
            <label for="type" class="font-bold text-surface-dark">
              Tipo de Mensaje
            </label>
            <div class="relative">
              <select
                name="type"
                id="type"
                class={[FIELD, "w-full pr-11 cursor-pointer appearance-none"]}
                required
              >
                <option value="suggestion">Sugerencia o idea</option>
                <option value="bug">Reporte de error</option>
                <option value="other">Otro</option>
              </select>
              <ChevronDown
                class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <label for="message" class="font-bold text-surface-dark">
              Tu Mensaje
            </label>
            <textarea
              name="message"
              id="message"
              rows={5}
              class={[FIELD, "resize-y min-h-[120px]"]}
              placeholder="Describe tu idea, problema o comentario con el mayor detalle posible..."
              maxlength={2000}
              required
              aria-describedby={error ? "message-error" : undefined}></textarea>
            {#if error}
              <Alert id="message-error" message={error} />
            {/if}
          </div>

          <!-- Honeypot: invisible to people and assistive tech, filled by bots -->
          <div
            class="absolute -left-[9999px] w-px h-px overflow-hidden"
            aria-hidden="true"
          >
            <label for="website">Sitio web</label>
            <input
              type="text"
              name="website"
              id="website"
              tabindex={-1}
              autocomplete="off"
            />
          </div>

          <Button type="submit" class="w-full" disabled={isSending}>
            {isSending ? "Enviando..." : "Enviar Mensaje"}
            {#if !isSending}<Send class="w-5 h-5" aria-hidden="true" />{/if}
          </Button>
        </form>
      {/if}
    </div>
  </div>
</div>
