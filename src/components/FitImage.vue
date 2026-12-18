<script setup lang="ts">
// Shows the whole screenshot (never cropped). Where the image and the box differ in shape,
// the gap is filled with a blurred, dimmed copy of the same image.
defineProps<{ src: string; alt: string; eager?: boolean }>()
</script>

<template>
  <span class="fit" :style="{ '--src': `url(${src})` }">
    <img :src="src" :alt="alt" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
  </span>
</template>

<style scoped>
.fit {
  position: absolute;
  inset: 0;
  display: block;
  overflow: hidden;
  background: var(--bg);
}
.fit::before {
  content: '';
  position: absolute;
  inset: -40px;
  background: var(--src) center / cover;
  filter: blur(26px) brightness(0.5) saturate(1.2);
}
.fit img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
