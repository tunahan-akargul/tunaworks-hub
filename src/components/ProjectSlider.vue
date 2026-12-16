<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Project } from '../data/projects'

const props = defineProps<{ projects: Project[] }>()

const AUTOPLAY_MS = 4500
const active = ref(0)
const paused = ref(false)
const title = ref('')
const desc = ref('')
const typing = ref<'title' | 'desc'>('title')

const current = computed(() => props.projects[active.value])

const go = (i: number) => (active.value = (i + props.projects.length) % props.projects.length)
const next = () => go(active.value + 1)

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
let run = 0

// erase what is there, then type the new title and description like the hero line
async function write(p: Project) {
  const id = ++run
  if (reduced) {
    title.value = p.title
    desc.value = p.description
    return
  }
  typing.value = 'desc'
  while (desc.value && id === run) {
    desc.value = desc.value.slice(0, Math.max(0, desc.value.length - 4))
    await sleep(8)
  }
  typing.value = 'title'
  while (title.value && id === run) {
    title.value = title.value.slice(0, -1)
    await sleep(18)
  }
  for (let i = 1; i <= p.title.length && id === run; i++) {
    title.value = p.title.slice(0, i)
    await sleep(55)
  }
  await sleep(120)
  typing.value = 'desc'
  for (let i = 1; i <= p.description.length && id === run; i++) {
    desc.value = p.description.slice(0, i)
    await sleep(10)
  }
}

watch(active, () => write(current.value))
onMounted(() => write(current.value))
onBeforeUnmount(() => run++)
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

        <div class="copy" aria-hidden="true">
          <h3>{{ title }}<span v-if="typing === 'title'" class="caret" /></h3>
          <p>{{ desc }}<span v-if="typing === 'desc'" class="caret" /></p>
        </div>
        <span class="sr">{{ current.title }}. {{ current.description }}</span>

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
  background: linear-gradient(to bottom, rgba(5, 6, 8, 0.94) 0%, rgba(5, 6, 8, 0.66) 36%, rgba(5, 6, 8, 0) 72%);
  pointer-events: none;
}

.copy { position: absolute; top: 0; left: 0; right: 56px; padding: clamp(18px, 3.2vw, 36px); color: #fff; }
h3 {
  margin: 0 0 12px;
  min-height: 1.15em;
  font-family: 'Unbounded Variable', var(--font-sans);
  font-size: clamp(21px, 3.5vw, 36px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: var(--accent);
}
p {
  margin: 0;
  max-width: 540px;
  min-height: 3em;
  font-family: var(--font-mono);
  font-size: clamp(12px, 1.35vw, 15px);
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
}
.caret { display: inline-block; width: 0.5em; height: 1em; margin-left: 3px; vertical-align: -0.12em; background: currentColor; animation: blink 1.05s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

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
  p { max-width: none; }
}
</style>
