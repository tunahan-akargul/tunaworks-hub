<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Project } from '../data/projects'

const props = defineProps<{ projects: Project[] }>()

const AUTOPLAY_MS = 6500
const active = ref(0)
const paused = ref(false)

const current = computed(() => props.projects[active.value])
const titleWords = computed(() => current.value.title.split(' '))
// the description starts once the last title word has landed
const descDelay = computed(() => 160 + titleWords.value.length * 90 + 120)

const go = (i: number) => (active.value = (i + props.projects.length) % props.projects.length)
const next = () => go(active.value + 1)
</script>

<template>
  <section class="slider" aria-label="Project showcase">
    <component
      :is="current.url ? 'a' : 'div'"
      class="stage"
      :class="{ glow: !!current.glow, link: !!current.url }"
      :style="current.glow ? { '--glow': current.glow } : undefined"
      :href="current.url"
      :target="current.url ? '_blank' : undefined"
      :rel="current.url ? 'noopener' : undefined"
      :aria-label="current.url ? `Open ${current.title}` : undefined"
      @mouseenter="paused = true"
      @mouseleave="paused = false"
      @focusin="paused = true"
      @focusout="paused = false"
    >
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
        <div class="scrim" aria-hidden="true" />

        <Transition name="txt" mode="out-in">
          <div :key="current.id" class="copy">
            <h3>
              <template v-for="(w, i) in titleWords" :key="i"><span class="w" :style="{ '--i': i }">{{ w }}</span>{{ ' ' }}</template>
            </h3>
            <p :style="{ '--d': `${descDelay}ms` }">{{ current.description }}</p>
          </div>
        </Transition>

        <span v-if="current.url" class="go" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l6-6M6 5h5v5" /></svg>
        </span>
      </div>
    </component>

    <div class="dots" role="tablist" aria-label="Choose a project">
      <button
        v-for="(p, i) in projects"
        :key="p.id"
        type="button"
        role="tab"
        class="dot"
        :class="{ on: i === active }"
        :aria-selected="i === active"
        :aria-label="`Show ${p.title}`"
        @click="go(i)"
      >
        <i
          v-if="i === active"
          :key="active"
          class="fill"
          :style="{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }"
          @animationend="next"
        />
      </button>
    </div>
  </section>
</template>

<style scoped>
.slider { display: flex; flex-direction: column; align-items: center; gap: 22px; }

.stage {
  display: block;
  width: 100%;
  padding: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  transition: border-color 0.5s, box-shadow 0.5s;
}
.stage.link { cursor: pointer; }
.stage.glow {
  border-color: color-mix(in srgb, var(--glow) 45%, transparent);
  box-shadow: 0 0 60px -14px color-mix(in srgb, var(--glow) 50%, transparent);
}

.viewport {
  position: relative;
  aspect-ratio: 16 / 7.6;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #07080a;
  isolation: isolate;
}

/* slow zoom while shown, crossfade between slides; the zoom resets only after the fade ends */
.viewport img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  opacity: 0;
  transform: scale(1);
  transition: opacity 0.9s ease, transform 0s linear 0.9s;
}
.viewport img.on {
  opacity: 1;
  transform: scale(1.09);
  transition: opacity 0.9s ease, transform 8s linear;
}

.scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(5, 6, 8, 0.94) 0%, rgba(5, 6, 8, 0.62) 34%, rgba(5, 6, 8, 0) 68%);
  pointer-events: none;
}

.copy { position: absolute; left: 0; right: 0; bottom: 0; padding: clamp(18px, 3.4vw, 40px); color: #fff; }
h3 { margin: 0 0 8px; font-size: clamp(26px, 4.4vw, 46px); font-weight: 600; line-height: 1.05; letter-spacing: -0.04em; }
.w { display: inline-block; animation: word 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) calc(160ms + var(--i) * 90ms) backwards; }
p { margin: 0; max-width: 520px; font-size: clamp(13px, 1.5vw, 16px); line-height: 1.5; color: rgba(255, 255, 255, 0.78); animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d) backwards; }
@keyframes word { from { opacity: 0; filter: blur(10px); transform: translateY(14px); } }

.txt-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.txt-leave-to { opacity: 0; transform: translateY(-6px); }

.go {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: rgba(10, 11, 14, 0.5);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #fff;
  transition: transform 0.2s, background 0.2s;
}
.stage.link:hover .go { transform: translate(2px, -2px); background: rgba(10, 11, 14, 0.8); }

.dots { display: flex; align-items: center; gap: 8px; }
.dot {
  position: relative;
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--border-strong);
  cursor: pointer;
  overflow: hidden;
  transition: width 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), background 0.2s;
}
.dot:hover { background: var(--muted); }
.dot.on { width: 30px; }
.fill {
  position: absolute;
  inset: 0;
  background: var(--accent);
  transform-origin: left;
  animation: fill linear forwards;
}
@keyframes fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }

@media (max-width: 720px) {
  .viewport { aspect-ratio: 4 / 3; }
  p { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
}
</style>
