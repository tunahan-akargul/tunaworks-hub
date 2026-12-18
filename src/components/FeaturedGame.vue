<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Project } from '../data/projects'
import { useI18n } from '../i18n'
import FitImage from './FitImage.vue'

defineProps<{ project: Project; selected?: boolean }>()
const { t, path } = useI18n()
</script>

<template>
  <article class="feature" :class="{ selected }" :style="{ '--glow': project.glow }">
    <div class="art">
      <FitImage :src="project.image" :alt="`${project.title} ${t('card.shot')}`" eager />
      <span class="play" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
      </span>
    </div>

    <div class="text">
      <p class="label">
        <i class="dot" aria-hidden="true" />
        {{ t('featured.label') }}
      </p>
      <h2>
        <!-- stretched link: the whole banner opens the game page -->
        <RouterLink class="stretch" :to="path(project.url!)">{{ project.title }}</RouterLink>
      </h2>
      <p class="desc">{{ project.description }}</p>
      <div class="actions">
        <RouterLink class="btn" :to="`${path(project.url!)}#trailer`">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>
          {{ t('featured.trailer') }}
        </RouterLink>
        <RouterLink class="ghost" :to="path(project.url!)">
          {{ t('featured.page') }}
          <span aria-hidden="true">→</span>
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.feature {
  position: relative;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 8px;
  padding: 8px;
  margin-bottom: 16px;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--glow) 45%, transparent);
  border-radius: 16px;
  box-shadow: 0 0 70px -16px color-mix(in srgb, var(--glow) 50%, transparent);
  transition:
    border-color 0.2s,
    box-shadow 0.3s;
}
.feature:hover,
.feature.selected {
  border-color: color-mix(in srgb, var(--glow) 75%, transparent);
  box-shadow: 0 0 90px -12px color-mix(in srgb, var(--glow) 65%, transparent);
}

.art {
  position: relative;
  min-height: 300px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.play {
  position: absolute;
  inset: 0;
  margin: auto;
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  padding-left: 3px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  background: rgba(22, 27, 34, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #fff;
  transition:
    transform 0.25s,
    background 0.25s;
}
.feature:hover .play {
  transform: scale(1.08);
  background: color-mix(in srgb, var(--glow) 55%, rgba(22, 27, 34, 0.6));
}

.text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  padding: 26px 30px 26px 24px;
}
.label {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  color: color-mix(in srgb, var(--glow) 55%, #fff);
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--glow);
  animation: pulse 1.8s ease-in-out infinite;
}
@keyframes pulse {
  50% {
    opacity: 0.35;
  }
}
h2 {
  margin: 0;
  font-family: 'Unbounded Variable', var(--font-sans);
  font-size: clamp(24px, 3.2vw, 36px);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
}
.stretch::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: 16px;
}
.desc {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
}
.actions {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}
.btn,
.ghost {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  transition:
    opacity 0.15s,
    background 0.15s,
    border-color 0.15s;
}
.btn {
  background: var(--btn-bg);
  color: var(--btn-fg);
}
.btn:hover {
  opacity: 0.85;
}
.ghost {
  border: 1px solid var(--border-strong);
}
.ghost:hover {
  background: var(--surface-2);
}

/* the art box is wider than the 16:9 image on desktop: fill it (only the image's black top/bottom margins are cut) */
@media (min-width: 861px) {
  .art :deep(.fit img) {
    object-fit: cover;
  }
}

@media (max-width: 860px) {
  .feature {
    grid-template-columns: 1fr;
  }
  .art {
    min-height: 0;
    aspect-ratio: 16 / 10;
  }
  .text {
    padding: 18px 14px 16px;
  }
}
</style>
