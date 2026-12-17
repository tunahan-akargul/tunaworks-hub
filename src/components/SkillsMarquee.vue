<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '../i18n'

const { t, list } = useI18n()
const skills = computed(() => list('marquee.skills'))
</script>

<template>
  <section class="marquee" :aria-label="t('marquee.aria')">
    <div class="track">
      <ul v-for="n in 2" :key="n" :aria-hidden="n === 2">
        <li v-for="s in skills" :key="s">{{ s }}</li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.marquee {
  overflow: hidden;
  padding: 28px 0;
  border-top: 1px solid var(--border);
  margin-bottom: 24px;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);
}
.track {
  display: flex;
  width: max-content;
  animation: scroll 40s linear infinite;
}
.marquee:hover .track {
  animation-play-state: paused;
}
ul {
  display: flex;
  gap: 12px;
  margin: 0;
  padding: 0 6px;
  list-style: none;
}
li {
  padding: 7px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}
@keyframes scroll {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .track {
    width: auto;
    flex-wrap: wrap;
    justify-content: center;
    padding: 0 24px;
  }
  ul {
    flex-wrap: wrap;
    justify-content: center;
  }
  ul[aria-hidden='true'] {
    display: none;
  }
  .marquee {
    -webkit-mask-image: none;
    mask-image: none;
  }
}
</style>
