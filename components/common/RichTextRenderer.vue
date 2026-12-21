<script setup lang="ts">
/*
 * Renderiza texto longo do domínio.
 *
 * O domínio entrega HTML sanitizado — markdown dos seeds já convertido no
 * adapter, HTML do CMS passado direto (ver
 * `core/infrastructure/content/markdown.ts`). Este componente só aplica a
 * tipografia: não converte nada, para que a apresentação não precise saber de
 * onde o conteúdo veio.
 *
 * O `v-html` é intencional e a regra fica desligada no arquivo inteiro: um
 * `eslint-disable-next-line` no template viraria um nó de comentário antes da
 * div, dando dois nós raiz ao componente — e aí o Vue para de repassar
 * `class` e demais atributos de quem o usa.
 */
/* eslint-disable vue/no-v-html */
defineProps<{
  html: string
  /** `sm` aperta a tipografia para caber em card. */
  size?: 'base' | 'sm'
}>()
</script>

<template>
  <div class="rich-text" :class="{ 'rich-text--sm': size === 'sm' }" v-html="html" />
</template>
