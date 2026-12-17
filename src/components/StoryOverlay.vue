<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from '../i18n'
import stories from '../data/stories.json'
import { storyId } from '../ui'

const { t, lang, projects } = useI18n()
type Story = { title: string; subtitle: string; paragraphs: string[] }
const story = computed(() => (stories as unknown as Record<string, Record<string, Story>>)[storyId.value ?? '']?.[lang.value])
// the games that share this story, so the gallery covers all of them
const games = computed(() => projects.value.filter((p) => p.story === storyId.value && p.gallery?.length))

const close = () => (storyId.value = null)
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  document.body.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <div v-if="story" class="overlay" @mousedown.self="close">
    <article class="panel" role="dialog" aria-modal="true" :aria-label="story.title">
      <button type="button" class="x" :aria-label="t('story.close')" @click="close">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <p class="eyebrow">{{ story.subtitle }}</p>
      <h2>{{ story.title }}</h2>

      <div class="gallery">
        <template v-for="g in games" :key="g.id">
          <img v-for="(src, i) in g.gallery" :key="src" :src="src" :alt="`${g.title} ${t('card.shot')} ${i + 1}`" loading="lazy" />
        </template>
      </div>

      <p v-for="(para, i) in story.paragraphs" :key="i" class="para">{{ para }}</p>
    </article>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
  padding: 8vh 16px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: fade 0.2s ease-out;
}
.panel {
  position: relative;
  width: 100%;
  max-width: 680px;
  padding: clamp(24px, 5vw, 44px);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 16px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
  animation: pop 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.x {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition:
    color 0.15s,
    background 0.15s,
    border-color 0.15s;
}
.x:hover {
  color: var(--text);
  background: var(--surface-2);
  border-color: var(--border);
}
.eyebrow {
  margin: 0 0 10px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent);
}
h2 {
  margin: 0 0 24px;
  font-size: clamp(24px, 4vw, 32px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.035em;
}
.gallery {
  display: flex;
  gap: 10px;
  margin: 0 calc(clamp(24px, 5vw, 44px) * -1) 28px;
  padding: 0 clamp(24px, 5vw, 44px) 6px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
}
.gallery img {
  flex: none;
  height: 150px;
  width: auto;
  border: 1px solid var(--border);
  border-radius: 8px;
  scroll-snap-align: start;
}
.para {
  margin: 0 0 16px;
  color: var(--muted);
  font-size: 16px;
  line-height: 1.7;
}
.para:last-child {
  margin: 0;
  color: var(--text);
}

@keyframes fade {
  from {
    opacity: 0;
  }
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.98);
  }
}
</style>
