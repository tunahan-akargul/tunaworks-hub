<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { isInternal, isSameSite, type Project } from '../data/projects'
import { useI18n } from '../i18n'
import FitImage from './FitImage.vue'

const props = defineProps<{ projects: Project[] }>()
const { t, path } = useI18n()

const AUTOPLAY_MS = 4500
const active = ref(0)
const paused = ref(false)
const title = ref('')
const desc = ref('')
const descIn = ref(false)

const current = computed(() => props.projects[active.value])

// only the slide on screen and the next one are fetched; the rest load as the show reaches them
const loaded = ref(new Set<number>([0, 1]))
watch(
  active,
  (i) => {
    loaded.value.add(i)
    loaded.value.add((i + 1) % props.projects.length)
  },
  { immediate: true },
)
const internal = computed(() => isInternal(current.value.url))
const sameSite = computed(() => isSameSite(current.value.url))

// hover pausing is for mice only: after a tap, touch browsers keep "hover" and would freeze the show
function hoverPause(e: PointerEvent, on: boolean) {
  if (e.pointerType === 'mouse') paused.value = on
}

// horizontal swipe on the picture changes the slide
let swipeX: number | null = null
let swiped = false
function swipeStart(e: PointerEvent) {
  if (e.pointerType === 'mouse') return
  swipeX = e.clientX
  swiped = false
}
function swipeEnd(e: PointerEvent) {
  if (swipeX === null) return
  const dx = e.clientX - swipeX
  swipeX = null
  if (Math.abs(dx) > 40) {
    swiped = true
    go(active.value + (dx < 0 ? 1 : -1))
  }
}
// a swipe must not count as a tap on the link underneath
function swallowSwipeClick(e: MouseEvent) {
  if (swiped) {
    e.preventDefault()
    e.stopPropagation()
    swiped = false
  }
}

const go = (i: number) => (active.value = (i + props.projects.length) % props.projects.length)
const next = () => go(active.value + 1)

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
let run = 0

// the title is erased and typed again like the hero line; the description fades in after it
async function write(p: Project) {
  const id = ++run
  if (reduced) {
    title.value = p.title
    desc.value = p.description
    descIn.value = true
    return
  }
  descIn.value = false
  while (title.value && id === run) {
    title.value = title.value.slice(0, -1)
    await sleep(18)
  }
  for (let i = 1; i <= p.title.length && id === run; i++) {
    title.value = p.title.slice(0, i)
    await sleep(55)
  }
  if (id !== run) return
  await sleep(120)
  if (id !== run) return
  desc.value = p.description
  descIn.value = true
}

watch(active, () => write(current.value))
onMounted(() => write(current.value))
onBeforeUnmount(() => run++)
</script>

<template>
  <section class="slider" :aria-label="t('slider.aria')">
    <div class="copy" aria-hidden="true">
      <h2>{{ title }}<span class="caret" /></h2>
      <p :class="{ in: descIn }">{{ desc }}</p>
    </div>
    <span class="sr">{{ current.title }}. {{ current.description }}</span>

    <component
      :is="internal ? RouterLink : current.url ? 'a' : 'div'"
      class="stage"
      :class="{ glow: !!current.glow, link: !!current.url }"
      :style="current.glow ? { '--glow': current.glow } : undefined"
      :to="internal ? path(current.url!) : undefined"
      :href="current.url && !internal ? current.url : undefined"
      :target="current.url && !sameSite ? '_blank' : undefined"
      :rel="current.url && !sameSite ? 'noopener' : undefined"
      :aria-label="current.url ? t('slider.open', { name: current.title }) : undefined"
      @pointerenter="hoverPause($event, true)"
      @pointerleave="hoverPause($event, false)"
      @pointerdown="swipeStart"
      @pointerup="swipeEnd"
      @pointercancel="swipeX = null"
      @click.capture="swallowSwipeClick"
      @focusin="paused = true"
      @focusout="paused = false"
    >
      <div class="viewport">
        <div v-for="(p, i) in projects" :key="p.id" class="slide" :class="{ on: i === active }">
          <FitImage v-if="loaded.has(i)" :src="p.image" :alt="i === active ? `${p.title} ${t('card.shot')}` : ''" eager />
        </div>
        <span v-if="internal" class="page-pill" aria-hidden="true">{{ t('slider.page') }} →</span>
        <span v-if="current.url" class="go" aria-hidden="true">
          <svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M5 11l6-6M6 5h5v5" />
          </svg>
        </span>
      </div>
    </component>

    <div class="dots" role="tablist" :aria-label="t('slider.choose')">
      <button
        v-for="(p, i) in projects"
        :key="p.id"
        type="button"
        role="tab"
        class="dot"
        :class="{ on: i === active }"
        :aria-selected="i === active"
        :aria-label="t('slider.show', { name: p.title })"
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

    <!-- phones: swipe the picture; a counter and one thin progress line replace the dots -->
    <div class="mini" aria-hidden="true">
      <span class="count">{{ active + 1 }} / {{ projects.length }}</span>
      <span class="line">
        <i
          :key="active"
          class="fill"
          :style="{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }"
          @animationend="next"
        />
      </span>
    </div>
  </section>
</template>

<style scoped>
.slider {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}

.stage {
  display: block;
  width: 100%;
  padding: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  transition:
    border-color 0.5s,
    box-shadow 0.5s;
}
.stage.link {
  cursor: pointer;
}
.stage.glow {
  border-color: color-mix(in srgb, var(--glow) 45%, transparent);
  box-shadow: 0 0 60px -14px color-mix(in srgb, var(--glow) 50%, transparent);
}

.viewport {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  isolation: isolate;
}

/* gentle zoom while shown, crossfade between slides; the zoom resets only after the fade ends */
.slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(1);
  transition:
    opacity 0.9s ease,
    transform 0s linear 0.9s;
}
.slide.on {
  opacity: 1;
  transform: scale(1.03);
  transition:
    opacity 0.9s ease,
    transform 8s linear;
}

.copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 680px;
  margin-bottom: 6px;
  text-align: center;
}
h2 {
  margin: 0 0 14px;
  min-height: 1.2em;
  font-family: 'Unbounded Variable', var(--font-sans);
  font-size: clamp(24px, 4.2vw, 42px);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--accent);
}
.caret {
  display: inline-block;
  width: 0.45em;
  height: 0.9em;
  margin-left: 4px;
  vertical-align: -0.08em;
  background: var(--accent);
  animation: blink 1.05s steps(1) infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
p {
  margin: 0;
  min-height: 3.2em;
  font-size: clamp(14px, 1.6vw, 17px);
  line-height: 1.6;
  color: var(--muted);
  opacity: 0;
  filter: blur(6px);
  transform: translateY(8px);
  transition:
    opacity 0.6s ease,
    filter 0.6s ease,
    transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
}
p.in {
  opacity: 1;
  filter: none;
  transform: none;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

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
  background: rgba(22, 27, 34, 0.5);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #fff;
  transition:
    transform 0.2s,
    background 0.2s;
}
.stage.link:hover .go {
  transform: translate(2px, -2px);
  background: rgba(22, 27, 34, 0.8);
}

.mini {
  display: none;
  align-items: center;
  gap: 14px;
  width: 100%;
  max-width: 260px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}
.mini .line {
  position: relative;
  flex: 1;
  height: 3px;
  border-radius: 999px;
  background: var(--border-strong);
  overflow: hidden;
}
.stage {
  touch-action: pan-y;
}
.dots {
  display: flex;
  align-items: center;
  gap: 8px;
}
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
  transition:
    width 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
    background 0.2s;
}
.dot:hover {
  background: var(--muted);
}
.dot.on {
  width: 30px;
}
.fill {
  position: absolute;
  inset: 0;
  background: var(--accent);
  transform-origin: left;
  animation: fill linear forwards;
}
@keyframes fill {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (max-width: 720px) {
  .dots {
    display: none;
  }
  .mini {
    display: flex;
  }
  .viewport {
    aspect-ratio: 4 / 3;
  }
  p {
    min-height: 5em;
  }
}
.page-pill {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 2;
  padding: 7px 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: rgba(22, 27, 34, 0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #fff;
  font-family: var(--font-mono);
  font-size: 12px;
}
</style>
