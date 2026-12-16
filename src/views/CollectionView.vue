<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ProjectCard from '../components/ProjectCard.vue'
import { projects, type Category } from '../data/projects'
import { paletteOpen } from '../ui'

const props = defineProps<{ category: Category }>()

const copy = {
  game: { eyebrow: 'Games', title: 'Games I made.', sub: 'Built with Unity and C#, from my very first game to my latest.' },
  website: { eyebrow: 'Websites', title: 'Websites and web apps.', sub: 'Tools and products built with JavaScript and Vue, all free to use.' },
} as const

const query = ref('')
const selected = ref(-1)
const input = ref<HTMLInputElement | null>(null)

const matches = computed(() => {
  const q = query.value.trim().toLowerCase()
  return projects.filter((p) => {
    if (p.category !== props.category) return false
    if (!q) return true
    return [p.title, p.description, p.platform, ...p.tags].join(' ').toLowerCase().includes(q)
  })
})
const live = computed(() => matches.value.filter((p) => p.status !== 'archived'))
const archived = computed(() => matches.value.filter((p) => p.status === 'archived'))
const openable = computed(() => matches.value.filter((p) => p.url))
const selectedId = computed(() => openable.value[selected.value]?.id)

watch([query, () => props.category], () => {
  selected.value = query.value.trim() ? 0 : -1
})

function open(p?: (typeof projects)[number]) {
  if (!p?.url) return
  if (p.url.includes('.tunaworks.site')) location.href = p.url
  else window.open(p.url, '_blank', 'noopener')
}

function onKey(e: KeyboardEvent) {
  if (paletteOpen.value) return
  const typing = (e.target as HTMLElement)?.tagName === 'INPUT'
  if (e.key === '/' && !typing) {
    e.preventDefault()
    input.value?.focus()
    return
  }
  if (e.key === 'Escape') {
    query.value = ''
    selected.value = -1
    input.value?.blur()
    return
  }
  const n = openable.value.length
  if (!n || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault()
    selected.value = (selected.value + 1) % n
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault()
    selected.value = selected.value <= 0 ? n - 1 : selected.value - 1
  } else if (e.key === 'Enter' && selected.value >= 0) {
    e.preventDefault()
    open(openable.value[selected.value])
  } else return
  nextTick(() => document.querySelector('.card.selected')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="page">
    <div class="grid-bg" aria-hidden="true" />
    <header class="intro">
      <p class="eyebrow enter">{{ copy[category].eyebrow }}</p>
      <h1 class="enter" style="--d: 60ms">{{ copy[category].title }}</h1>
      <p class="sub enter" style="--d: 120ms">{{ copy[category].sub }}</p>
    </header>

    <main class="wrap">
      <label class="search enter" style="--d: 180ms">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input ref="input" v-model="query" type="text" :placeholder="`Search ${copy[category].eyebrow.toLowerCase()}`" autocomplete="off" spellcheck="false" :aria-label="`Search ${copy[category].eyebrow.toLowerCase()}`" />
        <kbd class="key">/</kbd>
      </label>

      <TransitionGroup v-if="live.length" name="list" tag="div" class="grid">
        <ProjectCard v-for="(p, i) in live" :key="p.id" v-reveal :project="p" :selected="selectedId === p.id" :eager="i < 2" />
      </TransitionGroup>

      <template v-if="archived.length">
        <h2 class="group">Archived</h2>
        <TransitionGroup name="list" tag="div" class="grid">
          <ProjectCard v-for="p in archived" :key="p.id" v-reveal :project="p" :selected="selectedId === p.id" />
        </TransitionGroup>
      </template>

      <p v-if="!matches.length" class="empty">Nothing matches “{{ query }}”.</p>
    </main>
  </div>
</template>

<style scoped>
.page { position: relative; }
.enter { animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms) backwards; }

.grid-bg {
  position: absolute;
  inset: 0 0 auto;
  height: 620px;
  background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 64px 64px;
  background-position: center top;
  -webkit-mask-image: radial-gradient(ellipse 60% 70% at 50% 10%, #000 0%, transparent 100%);
  mask-image: radial-gradient(ellipse 60% 70% at 50% 10%, #000 0%, transparent 100%);
  pointer-events: none;
}

.intro { position: relative; display: flex; flex-direction: column; align-items: center; padding: 150px 24px 44px; text-align: center; }
.eyebrow { margin: 0 0 14px; font-family: var(--font-mono); font-size: 13px; color: var(--accent); }
h1 { margin: 0; font-size: clamp(34px, 6vw, 56px); font-weight: 600; line-height: 1.05; letter-spacing: -0.045em; }
.sub { margin: 16px 0 0; max-width: 520px; color: var(--muted); }

.wrap { position: relative; max-width: 1040px; margin: 0 auto; padding: 0 24px 96px; }

.search {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 760px;
  margin: 0 auto 40px;
  padding: 0 14px;
  height: 52px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  color: var(--muted);
  transition: border-color 0.15s;
}
.search:focus-within { border-color: var(--border-strong); color: var(--text); }
.search input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--text); font: inherit; font-size: 16px; }
.search input::placeholder { color: var(--muted); }

.grid { position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.group { margin: 56px 0 18px; font-family: var(--font-mono); font-size: 12px; font-weight: 400; color: var(--muted); }

.list-move, .list-enter-active, .list-leave-active { transition: opacity 0.2s, transform 0.2s; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateY(6px); }
.list-leave-active { position: absolute; }

.empty { text-align: center; color: var(--muted); padding: 64px 0; margin: 0; }

@media (max-width: 720px) {
  .intro { padding-top: 130px; }
  .grid { grid-template-columns: 1fr; }
}
</style>
