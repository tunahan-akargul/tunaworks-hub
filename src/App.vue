<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useI18n } from './i18n'
import CommandPalette from './components/CommandPalette.vue'
import MobileMenu from './components/MobileMenu.vue'
import StoryOverlay from './components/StoryOverlay.vue'
import { paletteOpen, storyId } from './ui'

const { t, path, other, otherPath, lang } = useI18n()
const route = useRoute()
const menuOpen = ref(false)
watch(
  () => route.fullPath,
  () => (menuOpen.value = false),
)
const rememberLang = () => {
  try {
    localStorage.setItem('lang', other.value)
  } catch {
    /* storage unavailable */
  }
}

function onKey(e: KeyboardEvent) {
  if (paletteOpen.value || storyId.value) return
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    paletteOpen.value = true
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="shell">
    <div class="ambient" aria-hidden="true"><i /><i /><i /></div>
    <header class="nav-wrap">
      <nav class="nav" :aria-label="t('nav.main')">
        <RouterLink class="brand" :to="path('/')" :aria-label="t('nav.homeLabel')">
          <img src="/logo.png" alt="" width="22" height="22" />
          <span>tunaworks</span>
        </RouterLink>
        <div class="links">
          <RouterLink :to="path('/')">{{ t('nav.home') }}</RouterLink>
          <RouterLink :to="path('/games')">{{ t('nav.games') }}</RouterLink>
          <RouterLink :to="path('/websites')">{{ t('nav.websites') }}</RouterLink>
        </div>
        <div class="actions">
          <RouterLink
            class="lang"
            :to="otherPath"
            :title="t('lang.otherName')"
            :aria-label="`${t('lang.other')} · ${t('lang.switch')}`"
            :hreflang="other"
            @click="rememberLang"
            >{{ t('lang.other') }}</RouterLink
          >
          <button type="button" class="icon-btn" :aria-label="t('nav.search')" @click="paletteOpen = true">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
          <a class="btn" href="https://www.tunahanakargul.site" target="_blank" rel="noopener">{{ t('nav.portfolio') }}</a>
        </div>
        <button
          type="button"
          class="menu-btn"
          :aria-label="menuOpen ? t('menu.close') : t('menu.open')"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path v-if="!menuOpen" d="M4 8h16M4 16h16" />
            <path v-else d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </nav>
    </header>

    <main id="main"><RouterView :key="lang" /></main>

    <footer class="footer">
      <span>© {{ new Date().getFullYear() }} Tunahan Akargül</span>
      <a href="https://www.tunahanakargul.site" target="_blank" rel="noopener">{{ t('nav.portfolio') }}</a>
      <a href="https://github.com/tunahan-akargul" target="_blank" rel="noopener">GitHub</a>
      <a href="https://www.linkedin.com/in/tunahan-akargul/" target="_blank" rel="noopener">LinkedIn</a>
      <a href="mailto:tuna.akargul@gmail.com">{{ t('footer.email') }}</a>
    </footer>

    <MobileMenu v-if="menuOpen" @close="menuOpen = false" />
    <CommandPalette v-if="paletteOpen" @close="paletteOpen = false" />
    <StoryOverlay v-if="storyId" />
  </div>
</template>

<style scoped>
.shell {
  position: relative;
  min-height: 100vh;
  overflow-x: clip;
}

/* two very dark tinted lights that follow the whole page: emerald from the top-left corner, blue to the
   bottom-right corner (they scroll with the content), plus a faint teal bridge; transform-only drift */
.ambient {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}
.ambient i {
  position: absolute;
  width: 70vmax;
  height: 70vmax;
  border-radius: 50%;
  filter: blur(90px);
  will-change: transform;
}
.ambient i:nth-child(1) {
  top: -30vmax;
  left: -22vmax;
  background: rgba(16, 185, 129, 0.075);
  animation: drift-a 38s ease-in-out infinite alternate;
}
.ambient i:nth-child(2) {
  bottom: -30vmax;
  right: -22vmax;
  background: rgba(30, 90, 200, 0.07);
  animation: drift-b 46s ease-in-out infinite alternate;
}
.ambient i:nth-child(3) {
  top: 50%;
  left: 50%;
  margin: -22vmax 0 0 -22vmax;
  width: 44vmax;
  height: 44vmax;
  background: rgba(13, 148, 136, 0.035);
  animation: drift-c 54s ease-in-out infinite alternate;
}
@keyframes drift-a {
  to {
    transform: translate(10vw, 8vh) scale(1.12);
  }
}
@keyframes drift-b {
  to {
    transform: translate(-10vw, -8vh) scale(1.15);
  }
}
@keyframes drift-c {
  to {
    transform: translate(-8vw, 6vh) scale(0.9);
  }
}

/* nav */
.nav-wrap {
  position: fixed;
  inset: 16px 16px auto;
  z-index: 20;
  display: flex;
  justify-content: center;
  pointer-events: none;
}
.nav {
  pointer-events: auto;
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
  max-width: 880px;
  padding: 8px 8px 8px 16px;
  background: color-mix(in srgb, var(--bg) 78%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border);
  border-radius: 14px;
}
.nav::before {
  content: '';
  position: absolute;
  inset: -1px;
  padding: 1px;
  border-radius: 14px;
  background: conic-gradient(
    from var(--swirl),
    transparent 0 68%,
    color-mix(in srgb, var(--accent) 70%, transparent) 86%,
    var(--text) 100%
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.4s ease;
  animation: swirl 5s linear infinite;
}
.nav:hover::before {
  opacity: 1;
}
@keyframes swirl {
  to {
    --swirl: 360deg;
  }
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-weight: 600;
  letter-spacing: -0.02em;
  font-size: 15px;
}
.brand img {
  border-radius: 6px;
}
.links {
  display: flex;
  gap: 2px;
}
.links a {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--muted);
  transition:
    color 0.15s,
    background 0.15s;
}
.links a:hover {
  color: var(--text);
  background: var(--surface-2);
}
.links a.router-link-exact-active {
  color: var(--text);
  background: var(--surface-2);
}
.actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}
.lang {
  display: grid;
  place-items: center;
  height: 32px;
  padding: 0 9px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
  transition:
    color 0.15s,
    background 0.15s,
    border-color 0.15s;
}
.lang:hover {
  color: var(--text);
  background: var(--surface-2);
  border-color: var(--border-strong);
}
.icon-btn {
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
.icon-btn:hover {
  color: var(--text);
  background: var(--surface-2);
  border-color: var(--border);
}
.btn {
  padding: 6px 14px;
  border-radius: 8px;
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset;
  transition: opacity 0.15s;
}
.btn:hover {
  opacity: 0.85;
}

/* footer */
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 22px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 40px;
  border-top: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}
.footer a:hover {
  color: var(--text);
}

.menu-btn {
  display: none;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -6px 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--text);
  cursor: pointer;
}

@media (max-width: 760px) {
  .nav-wrap {
    z-index: 50; /* above the full-screen menu so the close button stays reachable */
  }
  .nav {
    grid-template-columns: 1fr auto;
    padding: 8px 8px 8px 14px;
  }
  .links,
  .actions {
    display: none;
  }
  .menu-btn {
    display: grid;
  }
  .brand {
    min-height: 44px;
  }
}

@media (pointer: coarse) {
  .footer a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 6px;
  }
}
</style>
