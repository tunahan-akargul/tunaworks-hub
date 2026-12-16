<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AboutBlock from './components/AboutBlock.vue'
import CommandPalette from './components/CommandPalette.vue'
import ProjectCard from './components/ProjectCard.vue'
import SkillsMarquee from './components/SkillsMarquee.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import TypeWriter from './components/TypeWriter.vue'
import { projects, type Category } from './data/projects'

type Filter = 'all' | Category

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'game', label: 'Games' },
  { id: 'website', label: 'Websites' },
]

const phrases = ['Hi there', 'You can look at my projects', 'Picsap', 'ALT F4 2D', 'WordWise']
const headline = ['Games and web apps,', 'built by Tunahan.']
const words = headline.map((line, li) => ({
  line: li,
  words: line.split(' ').map((w, wi) => ({ w, i: headline.slice(0, li).join(' ').split(' ').length * (li ? 1 : 0) + wi })),
}))

const query = ref('')
const filter = ref<Filter>('all')
const selected = ref(-1)
const palette = ref(false)
const input = ref<HTMLInputElement | null>(null)
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

const counts = computed(() => ({
  all: projects.length,
  game: projects.filter((p) => p.category === 'game').length,
  website: projects.filter((p) => p.category === 'website').length,
}))

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  return projects.filter((p) => {
    if (filter.value !== 'all' && p.category !== filter.value) return false
    if (!q) return true
    return [p.title, p.description, p.category, p.platform, ...p.tags].join(' ').toLowerCase().includes(q)
  })
})

// The featured project gets its own panel, but only on the unfiltered view
const showcase = computed(() => (!query.value.trim() && filter.value === 'all' ? projects.find((p) => p.featured) : undefined))
const gridItems = computed(() => results.value.filter((p) => p.id !== showcase.value?.id))
const selectedId = computed(() => results.value[selected.value]?.id)

watch([query, filter], () => {
  selected.value = query.value.trim() ? 0 : -1
})

function open(index: number) {
  const p = results.value[index]
  if (!p?.url) return
  if (p.url.includes('.tunaworks.site')) location.href = p.url
  else window.open(p.url, '_blank', 'noopener')
}

function onKey(e: KeyboardEvent) {
  if (palette.value) return
  const mod = e.metaKey || e.ctrlKey
  const typing = (e.target as HTMLElement)?.tagName === 'INPUT'
  if (mod && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    palette.value = true
    return
  }
  if (e.key === '/' && !typing) {
    e.preventDefault()
    input.value?.focus()
    input.value?.select()
    return
  }
  if (e.key === 'Escape') {
    query.value = ''
    selected.value = -1
    input.value?.blur()
    return
  }
  const n = results.value.length
  if (!n) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
    e.preventDefault()
    selected.value = (selected.value + 1) % n
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    e.preventDefault()
    selected.value = selected.value <= 0 ? n - 1 : selected.value - 1
  } else if (e.key === 'Enter' && selected.value >= 0) {
    e.preventDefault()
    open(selected.value)
  } else return
  nextTick(() => document.querySelector('.card.selected')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="page">
    <header class="nav-wrap">
      <nav class="nav enter" aria-label="Main">
        <a class="brand" href="/" aria-label="Tunaworks home">
          <img src="/logo.png" alt="" width="22" height="22" />
          <span>tunaworks</span>
        </a>
        <div class="links">
          <a href="#projects">Projects</a>
          <a href="https://github.com/tunahan-akargul" target="_blank" rel="noopener">GitHub</a>
        </div>
        <div class="actions">
          <ThemeToggle />
          <a class="btn" href="https://www.tunahanakargul.site" target="_blank" rel="noopener">Portfolio</a>
        </div>
      </nav>
    </header>

    <section class="hero">
      <div class="grid-bg" aria-hidden="true" />
      <div class="beams" aria-hidden="true">
        <i v-for="n in 8" :key="n" :class="`b${n}`" />
      </div>
      <div class="hero-inner">
        <img class="avatar enter" src="/images/profile.webp" alt="Tunahan Akargül" width="56" height="56" />
        <h1>
          <span v-for="l in words" :key="l.line" class="line">
            <template v-for="x in l.words" :key="x.i"><span class="w" :style="{ '--i': x.i }">{{ x.w }}</span>{{ ' ' }}</template>
          </span>
        </h1>
        <div class="enter" style="--d: 650ms"><TypeWriter :phrases="phrases" /></div>
      </div>
    </section>

    <main id="projects" class="projects">
      <div class="launcher enter" style="--d: 800ms">
        <label class="search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
          </svg>
          <input ref="input" v-model="query" type="text" placeholder="Search projects" autocomplete="off" spellcheck="false" aria-label="Search projects" />
          <button type="button" class="palette-btn" aria-label="Open command palette" @click.prevent="palette = true">
            <kbd class="key">{{ isMac ? '⌘' : 'Ctrl' }}</kbd><kbd class="key">K</kbd>
          </button>
        </label>
        <div class="filters" role="group" aria-label="Filter projects">
          <button v-for="f in filters" :key="f.id" type="button" :class="{ on: filter === f.id }" :aria-pressed="filter === f.id" @click="filter = f.id">
            {{ f.label }} <span>{{ counts[f.id] }}</span>
          </button>
        </div>
      </div>

      <div v-if="showcase" class="showcase" v-reveal>
        <ProjectCard :project="showcase" :selected="selectedId === showcase.id" eager />
      </div>

      <TransitionGroup v-if="results.length" name="list" tag="div" class="grid">
        <ProjectCard v-for="p in gridItems" :key="p.id" v-reveal :project="p" :selected="selectedId === p.id" />
      </TransitionGroup>
      <p v-if="!results.length" class="empty">No projects match “{{ query }}”.</p>

      <p class="hints" aria-hidden="true">
        <span><kbd class="key">↑</kbd><kbd class="key">↓</kbd> navigate</span>
        <span><kbd class="key">⏎</kbd> open</span>
        <span><kbd class="key">esc</kbd> clear</span>
      </p>
    </main>

    <div v-reveal><SkillsMarquee /></div>
    <div v-reveal><AboutBlock /></div>

    <footer class="footer">
      <span>© {{ new Date().getFullYear() }} Tunahan Akargül</span>
      <a href="https://www.tunahanakargul.site" target="_blank" rel="noopener">Portfolio</a>
      <a href="https://github.com/tunahan-akargul" target="_blank" rel="noopener">GitHub</a>
      <a href="https://www.linkedin.com/in/tunahan-akargul/" target="_blank" rel="noopener">LinkedIn</a>
    </footer>

    <CommandPalette v-if="palette" @close="palette = false" />
  </div>
</template>

<style scoped>
.page { position: relative; min-height: 100vh; overflow-x: clip; }

.enter { animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms) backwards; }

/* nav */
.nav-wrap { position: fixed; inset: 16px 16px auto; z-index: 20; display: flex; justify-content: center; pointer-events: none; }
.nav {
  pointer-events: auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
  max-width: 720px;
  padding: 8px 8px 8px 16px;
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border);
  border-radius: 14px;
}
.brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; letter-spacing: -0.02em; font-size: 15px; }
.brand img { border-radius: 6px; }
.links { display: flex; gap: 4px; }
.links a { padding: 6px 12px; border-radius: 8px; font-size: 14px; color: var(--muted); transition: color 0.15s, background 0.15s; }
.links a:hover { color: var(--text); background: var(--surface-2); }
.actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.btn {
  padding: 6px 14px;
  border-radius: 8px;
  background: var(--light-btn);
  color: var(--on-light);
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset;
  transition: opacity 0.15s;
}
.btn:hover { opacity: 0.85; }

/* hero */
.hero { position: relative; padding: 150px 24px 72px; text-align: center; }
.hero-inner { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 22px; }
.avatar { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border-strong); }
h1 {
  margin: 0;
  font-size: clamp(31px, 7vw, 64px);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.045em;
}
.line { display: block; }
.w { display: inline-block; animation: word 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) calc(150ms + var(--i) * 80ms) backwards; }
@keyframes word { from { opacity: 0; filter: blur(10px); transform: translateY(14px); } }

/* background: a faint grid plus beams that hang from the nav bar and share its width */
.grid-bg {
  position: absolute;
  inset: 0 0 auto;
  height: 860px;
  background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 64px 64px;
  background-position: center top;
  -webkit-mask-image: radial-gradient(ellipse 60% 70% at 50% 18%, #000 0%, transparent 100%);
  mask-image: radial-gradient(ellipse 60% 70% at 50% 18%, #000 0%, transparent 100%);
  pointer-events: none;
}
.beams {
  position: absolute;
  top: 78px;
  left: 50%;
  width: min(720px, calc(100% - 32px));
  height: 460px;
  transform: translateX(-50%);
  overflow: hidden;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 40%, transparent 96%), linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-composite: source-in;
  mask-image: linear-gradient(to bottom, #000 0%, #000 40%, transparent 96%), linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  mask-composite: intersect;
}
.beams i {
  position: absolute;
  top: -10%;
  height: 135%;
  background: linear-gradient(to bottom, var(--accent) 0%, color-mix(in srgb, var(--accent) 55%, transparent) 35%, transparent 78%);
  transform: rotate(24deg);
  transform-origin: top;
  opacity: var(--o);
  animation: beam var(--t) ease-in-out var(--s) infinite alternate;
}
.b1 { left: 22%; width: 10px; --o: 0.7;  --t: 7s;  --s: -2s; }
.b2 { left: 31%; width: 40px; --o: 0.35; --t: 9s;  --s: -5s; }
.b3 { left: 41%; width: 6px;  --o: 0.9;  --t: 6s;  --s: -1s; }
.b4 { left: 52%; width: 76px; --o: 0.28; --t: 11s; --s: -7s; }
.b5 { left: 62%; width: 12px; --o: 0.8;  --t: 8s;  --s: -3s; }
.b6 { left: 73%; width: 36px; --o: 0.4;  --t: 10s; --s: -6s; }
.b7 { left: 84%; width: 8px;  --o: 0.7;  --t: 7.5s; --s: -4s; }
.b8 { left: 96%; width: 54px; --o: 0.3;  --t: 12s; --s: -8s; }
@keyframes beam {
  from { translate: -22px 0; opacity: calc(var(--o) * 0.55); }
  to   { translate: 22px 0;  opacity: var(--o); }
}
:root[data-theme='light'] .beams { opacity: 0.6; }

/* projects */
.projects { position: relative; z-index: 1; max-width: 1040px; margin: 0 auto; padding: 0 24px 80px; }

.launcher { max-width: 760px; margin: 0 auto 40px; display: flex; flex-direction: column; gap: 14px; }
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px 0 14px;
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
.palette-btn { display: inline-flex; gap: 4px; padding: 4px; border: 0; background: transparent; cursor: pointer; }

.filters { display: flex; gap: 6px; flex-wrap: wrap; }
.filters button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font-size: 14px;
  cursor: pointer;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}
.filters button span { font-family: var(--font-mono); font-size: 12px; opacity: 0.7; }
.filters button:hover { color: var(--text); border-color: var(--border-strong); }
.filters button.on { color: var(--text); background: var(--surface-2); border-color: var(--border-strong); }

.showcase { margin-bottom: 16px; }
.grid { position: relative; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }

.list-move, .list-enter-active, .list-leave-active { transition: opacity 0.2s, transform 0.2s; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateY(6px); }
.list-leave-active { position: absolute; }

.empty { text-align: center; color: var(--muted); padding: 64px 0; margin: 0; }

.hints {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin: 40px 0 0;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}
.hints span { display: inline-flex; align-items: center; gap: 6px; }

/* footer */
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 22px;
  max-width: 1040px;
  margin: 0 auto;
  padding: 28px 24px 40px;
  border-top: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}
.footer a:hover { color: var(--text); }

@media (max-width: 720px) {
  .nav { grid-template-columns: 1fr auto; }
  .links { display: none; }
  .hero { padding-top: 130px; }
  .grid { grid-template-columns: 1fr; }
  .hints { display: none; }
}
</style>
