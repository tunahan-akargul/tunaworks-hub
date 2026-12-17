<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from '../i18n'
import { paletteOpen } from '../ui'

const emit = defineEmits<{ close: [] }>()
const { t, path, other, otherPath } = useI18n()

const rememberLang = () => {
  try {
    localStorage.setItem('lang', other.value)
  } catch {
    /* storage unavailable */
  }
  emit('close')
}
const openSearch = () => {
  emit('close')
  paletteOpen.value = true
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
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
  <div class="menu" role="dialog" aria-modal="true" :aria-label="t('nav.main')">
    <nav class="items">
      <RouterLink :to="path('/')" @click="emit('close')">{{ t('nav.home') }}</RouterLink>
      <RouterLink :to="path('/games')" @click="emit('close')">{{ t('nav.games') }}</RouterLink>
      <RouterLink :to="path('/websites')" @click="emit('close')">{{ t('nav.websites') }}</RouterLink>
    </nav>

    <div class="foot">
      <button type="button" class="row" @click="openSearch">{{ t('nav.search') }}</button>
      <RouterLink class="row" :to="otherPath" :hreflang="other" @click="rememberLang">{{ t('lang.otherName') }}</RouterLink>
      <a class="row primary" href="https://www.tunahanakargul.site" target="_blank" rel="noopener">{{ t('nav.portfolio') }}</a>
    </div>
  </div>
</template>

<style scoped>
.menu {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 92px 20px 28px;
  background: color-mix(in srgb, var(--bg) 94%, transparent);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  animation: fade 0.2s ease-out;
  overflow-y: auto;
}
.items {
  display: flex;
  flex-direction: column;
}
.items a {
  display: flex;
  align-items: center;
  min-height: 64px;
  border-bottom: 1px solid var(--border);
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.035em;
  color: var(--muted);
}
.items a.router-link-exact-active {
  color: var(--text);
}
.foot {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 28px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 16px;
  cursor: pointer;
}
.row.primary {
  border-color: transparent;
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-weight: 500;
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
</style>
