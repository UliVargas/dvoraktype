<script lang="ts">
  import { type PageUrl, pageMeta } from "../../seo";

  interface Props {
    page?: { title: string; description: string };
    url: PageUrl;
  }

  let { page, url }: Props = $props();

  const head = $derived(pageMeta(page, url));
</script>

<svelte:head>
  <title>{head.title}</title>
  <link rel="canonical" href={head.canonical} />
  {#each head.meta as tag (tag)}
    <meta {...tag} />
  {/each}
</svelte:head>
