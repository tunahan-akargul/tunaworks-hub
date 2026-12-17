<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { platformLabel } from '../data/projects'
import { useI18n } from '../i18n'
import { openProject } from '../open'

const emit = defineEmits<{ close: [] }>()
const router = useRouter()
const { t, path, projects, other, otherPath } = useI18n()

type Group = 'pages' | 'projects' | 'links' | 'actions'
interface Item {
  id: string
  group: Group
  label: string
  hint: string
  run: () => void
}

const go = (url: string) => () => window.open(url, '_blank', 'noopener')
const switchLang = () => {
  try {
    localStorage.setItem('lang', other.value)
  } catch {
    /* storage unavailable */
  }
  router.push(otherPath.value)
}

const items = computed<Item[]>(() => [
  { id: 'home', group: 'pages', label: t('nav.home'), hint: t('palette.homeHint'), run: () => router.push(path('/')) },
  { id: 'games', group: 'pages', label: t('nav.games'), hint: t('palette.gamesHint'), run: () => router.push(path('/games')) },
  { id: 'websites', group: 'pages', label: t('nav.websites'), hint: t('palette.websitesHint'), run: () => router.push(path('/websites')) },
  ...projects.value
    .filter((p) => p.url)
    .map<Item>((p) => ({
      id: p.id,
      group: 'projects',
      label: p.title,
      hint: platformLabel[p.platform],
      run: () => openProject(p, router, path),
    })),
  {
    id: 'portfolio',
    group: 'links',
    label: t('palette.openPortfolio'),
    hint: 'tunahanakargul.site',
    run: go('https://www.tunahanakargul.site'),
  },
  {
    id: 'email',
    group: 'links',
    label: t('palette.sendEmail'),
    hint: 'tuna.akargul@gmail.com',
    run: () => (location.href = 'mailto:tuna.akargul@gmail.com'),
  },
  { id: 'github', group: 'links', label: 'GitHub', hint: 'tunahan-akargul', run: go('https://github.com/tunahan-akargul') },
  { id: 'linkedin', group: 'links', label: 'LinkedIn', hint: 'tunahan-akargul', run: go('https://www.linkedin.com/in/tunahan-akargul/') },
  { id: 'lang', group: 'actions', label: t('palette.switchLang'), hint: t('palette.langHint'), run: switchLang },
  {
    id: 'copy-email',
    group: 'actions',
    label: t('palette.copyEmail'),
    hint: 'tuna.akargul@gmail.com',
    run: () => navigator.clipboard?.writeText('tuna.akargul@gmail.com').catch(() => {}),
  },
  {
    id: 'copy',
    group: 'actions',
    label: t('palette.copyLink'),
    hint: 'tunaworks.site',
    run: () => navigator.clipboard?.writeText('https://tunaworks.site').catch(() => {}),
  },
])

const query = ref('')
const active = ref(0)
const input = ref<HTMLInputElement | null>(null)
const list = ref<HTMLElement | null>(null)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? items.value.filter((i) => `${i.label} ${i.hint} ${i.group}`.toLowerCase().includes(q)) : items.value
})

const groups = computed(() => {
  const out: { name: Group; items: (Item & { index: number })[] }[] = []
  filtered.value.forEach((item, index) => {
    let g = out.find((x) => x.name === item.group)
    if (!g) out.push((g = { name: item.group, items: [] }))
    g.items.push({ ...item, index })
  })
  return out
})

watch(query, () => (active.value = 0))

function run(i: number) {
  const item = filtered.value[i]
  if (!item) return
  item.run()
  emit('close')
}

function onKey(e: KeyboardEvent) {
  const n = filtered.value.length
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  } else if (e.key === 'ArrowDown' && n) {
    e.preventDefault()
    active.value = (active.value + 1) % n
  } else if (e.key === 'ArrowUp' && n) {
    e.preventDefault()
    active.value = (active.value - 1 + n) % n
  } else if (e.key === 'Enter') {
    e.preventDefault()
    run(active.value)
  } else return
  nextTick(() => list.value?.querySelector('.active')?.scrollIntoView({ block: 'nearest' }))
}

onMounted(() => {
  input.value?.focus()
  window.addEventListener('keydown', onKey)
  document.body.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="overlay" @mousedown.self="emit('close')">
    <div class="panel" role="dialog" aria-modal="true" :aria-label="t('palette.aria')">
      <div class="top">
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref="input"
          v-model="query"
          type="text"
          :placeholder="t('palette.placeholder')"
          autocomplete="off"
          spellcheck="false"
          :aria-label="t('palette.aria')"
        />
      </div>

      <div ref="list" class="list">
        <template v-if="groups.length">
          <div v-for="g in groups" :key="g.name" class="group">
            <div class="group-name">{{ t(`palette.${g.name}`) }}</div>
            <button
              v-for="it in g.items"
              :key="it.id"
              type="button"
              class="row"
              :class="{ active: it.index === active }"
              @mousemove="active = it.index"
              @click="run(it.index)"
            >
              <span class="label">{{ it.label }}</span>
              <span class="hint">{{ it.hint }}</span>
            </button>
          </div>
        </template>
        <p v-else class="none">{{ t('palette.none', { q: query }) }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 16vh 16px 16px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: fade 0.15s ease-out;
}
.panel {
  width: 100%;
  max-width: 600px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  animation: pop 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.top {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  height: 56px;
  border-bottom: 1px solid var(--border);
  color: var(--muted);
}
.top input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 16px;
}
.top input::placeholder {
  color: var(--muted);
}

.list {
  max-height: min(52vh, 380px);
  overflow-y: auto;
  padding: 8px;
}
.group-name {
  padding: 10px 10px 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}
.row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.row.active {
  background: var(--surface-2);
}
.label {
  font-size: 14px;
  font-weight: 500;
}
.hint {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}
.none {
  margin: 0;
  padding: 32px 0;
  text-align: center;
  color: var(--muted);
  font-size: 14px;
}

@keyframes fade {
  from {
    opacity: 0;
  }
}
@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(-8px) scale(0.98);
  }
}
</style>
