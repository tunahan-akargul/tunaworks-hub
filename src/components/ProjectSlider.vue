<script setup lang="ts">
import { computed, ref } from 'vue'
import { platformLabel, type Project } from '../data/projects'

const props = defineProps<{ projects: Project[] }>()

const AUTOPLAY_MS = 5500
const active = ref(0)
const paused = ref(false)

const current = computed(() => props.projects[active.value])

function go(i: number) {
  active.value = (i + props.projects.length) % props.projects.length
}
const next = () => go(active.value + 1)
</script>

<template>
  <section class="slider" aria-label="Project showcase" @mouseenter="paused = true" @mouseleave="paused = false" @focusin="paused = true" @focusout="paused = false">
    <div class="stage" :class="{ glow: !!current.glow }" :style="current.glow ? { '--glow': current.glow } : undefined">
      <div class="viewport">
        <img
          v-for="(p, i) in projects"
          :key="p.id"
          :src="p.image"
          :alt="i === active ? `${p.title} screenshot` : ''"
          :class="{ on: i === active }"
          :loading="i < 2 ? 'eager' : 'lazy'"
          decoding="async"
        />
      </div>
    </div>

    <div class="caption">
      <div class="text">
        <h3>{{ current.title }}</h3>
        <p>{{ current.description }}</p>
      </div>
      <div class="side">
        <ul class="meta">
          <li class="platform">{{ platformLabel[current.platform] }}</li>
          <li v-for="t in current.tags" :key="t">{{ t }}</li>
        </ul>
        <a v-if="current.url" class="open" :href="current.url" target="_blank" rel="noopener">
          Open {{ current.title }}
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" /></svg>
        </a>
        <span v-else class="archived">Archived · no longer available</span>
      </div>
    </div>

    <div class="tabs" role="tablist">
      <button
        v-for="(p, i) in projects"
        :key="p.id"
        type="button"
        role="tab"
        class="tab"
        :class="{ on: i === active }"
        :aria-selected="i === active"
        @click="go(i)"
      >
        {{ p.title }}
        <i
          v-if="i === active"
          :key="`${active}`"
          class="bar"
          :style="{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }"
          @animationend="next"
        />
      </button>
    </div>
  </section>
</template>

<style scoped>
.slider { display: flex; flex-direction: column; gap: 24px; }

.stage {
  padding: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  transition: border-color 0.4s, box-shadow 0.4s;
}
.stage.glow {
  border-color: color-mix(in srgb, var(--glow) 45%, transparent);
  box-shadow: 0 0 60px -14px color-mix(in srgb, var(--glow) 50%, transparent);
}
.viewport {
  position: relative;
  aspect-ratio: 16 / 8.2;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}
.viewport img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  opacity: 0;
  transform: scale(1.015);
  transition: opacity 0.6s ease, transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.viewport img.on { opacity: 1; transform: none; }

.caption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 18px 32px; min-height: 92px; padding: 0 6px; }
.text { flex: 1 1 340px; max-width: 560px; }
h3 { margin: 0 0 6px; font-size: 22px; font-weight: 600; letter-spacing: -0.03em; }
.text p { margin: 0; color: var(--muted); font-size: 15px; }
.side { display: flex; flex-direction: column; align-items: flex-end; gap: 12px; flex: 0 1 auto; }
.meta { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px 14px; margin: 0; padding: 0; list-style: none; font-family: var(--font-mono); font-size: 12px; color: var(--muted); }
.platform { color: var(--accent); }
.open {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--light-btn);
  color: var(--on-light);
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset;
  transition: opacity 0.15s;
}
.open:hover { opacity: 0.85; }
.archived { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }

.tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
.tabs::-webkit-scrollbar { display: none; }
.tab {
  position: relative;
  flex: none;
  padding: 9px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
  cursor: pointer;
  overflow: hidden;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}
.tab:hover { color: var(--text); border-color: var(--border-strong); }
.tab.on { color: var(--text); background: var(--surface-2); border-color: var(--border-strong); }
.bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--accent);
  transform-origin: left;
  animation: fill linear forwards;
}
@keyframes fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }

@media (max-width: 720px) {
  .side { align-items: flex-start; }
  .meta { justify-content: flex-start; }
  .viewport { aspect-ratio: 16 / 10; }
}
</style>
