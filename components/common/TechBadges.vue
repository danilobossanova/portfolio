<script setup lang="ts">
/**
 * Floating brand chips around the hero portrait. Decorative: each carries its
 * own label, and the group is hidden from assistive tech because the same
 * stack is listed properly in the Toolkit section.
 *
 * Hidden below `sm` — at phone widths they would sit on top of the face.
 */
</script>

<template>
  <div aria-hidden="true">
    <div
      title="Quarkus"
      class="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-badge-quarkus shadow-float absolute top-8 left-2 transition-transform duration-200 hover:-translate-y-1"
    >
      <svg class="w-7 h-7" viewBox="0 0 32 32" fill="none">
        <path d="M16 3L28 10V22L16 29L4 22V10L16 3Z" stroke="#4695EB" stroke-width="2.2" />
        <path
          d="M16 8L23 12V20L16 24L9 20V12L16 8Z"
          fill="#4695EB"
          fill-opacity="0.25"
          stroke="#FFFFFF"
          stroke-width="1.6"
        />
        <path d="M18 18L23 23" stroke="#FF4A4A" stroke-width="2.4" stroke-linecap="round" />
      </svg>
      <span class="font-label text-[9px] text-white tracking-tight mt-0.5">Quarkus</span>
    </div>

    <div
      title="Spring AI"
      class="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-badge-spring shadow-float absolute top-20 -right-2 transition-transform duration-200 hover:-translate-y-1"
    >
      <svg class="w-7 h-7" viewBox="0 0 32 32" fill="none">
        <path
          d="M25.5 7.5C20.5 7.5 14 10 10.5 14.5C7 19 8.5 24 12.5 25.5C16.5 27 22 24 24.5 19C26.2 15.5 26 10.5 25.5 7.5Z"
          stroke="#6DB33F"
          stroke-width="2.2"
          stroke-linejoin="round"
        />
        <path d="M11 23C14 18.5 18 15 23 12" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="22.5" cy="9.5" r="2" fill="#6DB33F" />
      </svg>
      <span class="font-label text-[9px] text-white tracking-tight mt-0.5">Spring AI</span>
    </div>

    <div
      title="Oracle"
      class="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-badge-oracle shadow-float absolute bottom-16 -left-2 transition-transform duration-200 hover:-translate-y-1"
    >
      <svg class="w-8 h-5" viewBox="0 0 40 20" fill="none">
        <rect x="3" y="3" width="34" height="14" rx="7" stroke="#F80000" stroke-width="3.2" />
      </svg>
      <span class="font-label text-[9px] text-white/90 tracking-tight mt-1">Oracle</span>
    </div>

    <div
      title="PostgreSQL"
      class="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-2xl bg-surface shadow-float border border-outline-subtle absolute -bottom-2 left-1/2 -translate-x-1/2 transition-transform duration-200 hover:-translate-y-1"
    >
      <svg class="w-7 h-7" viewBox="0 0 32 32" fill="none">
        <ellipse cx="16" cy="9" rx="9" ry="4" stroke="#336791" stroke-width="2.2" />
        <path d="M7 9V16C7 18.2 11 20 16 20C21 20 25 18.2 25 16V9" stroke="#336791" stroke-width="2.2" />
        <path d="M7 16V23C7 25.2 11 27 16 27C21 27 25 25.2 25 23V16" stroke="#336791" stroke-width="2.2" />
      </svg>
      <span class="font-label text-[9px] text-on-surface tracking-tight mt-0.5">Postgres</span>
    </div>
  </div>
</template>
