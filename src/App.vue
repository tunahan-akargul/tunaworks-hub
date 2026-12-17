<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import CommandPalette from './components/CommandPalette.vue'
import StoryOverlay from './components/StoryOverlay.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import { paletteOpen, storyId } from './ui'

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
    <header class="nav-wrap">
      <nav class="nav" aria-label="Main">
        <RouterLink class="brand" to="/" aria-label="Tunaworks home">
          <img src="/logo.png" alt="" width="22" height="22" />
          <span>tunaworks</span>
        </RouterLink>
        <div class="links">
          <RouterLink to="/">Home</RouterLink>
          <RouterLink to="/games">Games</RouterLink>
          <RouterLink to="/websites">Websites</RouterLink>
        </div>
        <div class="actions">
          <ThemeToggle />
          <button type="button" class="icon-btn" aria-label="Search and commands" @click="paletteOpen = true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
          <a class="btn" href="https://www.tunahanakargul.site" target="_blank" rel="noopener">Portfolio</a>
        </div>
      </nav>
    </header>

    <RouterView />

    <footer class="footer">
      <span>© {{ new Date().getFullYear() }} Tunahan Akargül</span>
      <a href="https://www.tunahanakargul.site" target="_blank" rel="noopener">Portfolio</a>
      <a href="https://github.com/tunahan-akargul" target="_blank" rel="noopener">GitHub</a>
      <a href="https://www.linkedin.com/in/tunahan-akargul/" target="_blank" rel="noopener">LinkedIn</a>
      <a href="mailto:tuna.akargul@gmail.com">Email</a>
    </footer>

    <CommandPalette v-if="paletteOpen" @close="paletteOpen = false" />
    <StoryOverlay v-if="storyId" />
  </div>
</template>

<style scoped>
.shell { position: relative; min-height: 100vh; overflow-x: clip; }

/* nav */
.nav-wrap { position: fixed; inset: 16px 16px auto; z-index: 20; display: flex; justify-content: center; pointer-events: none; }
.nav {
  pointer-events: auto;
  position: relative;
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
.nav::before {
  content: '';
  position: absolute;
  inset: -1px;
  padding: 1px;
  border-radius: 14px;
  background: conic-gradient(from var(--swirl), transparent 0 68%, color-mix(in srgb, var(--accent) 70%, transparent) 86%, var(--text) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none;
  animation: swirl 5s linear infinite;
}
@keyframes swirl { to { --swirl: 360deg; } }
.brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; letter-spacing: -0.02em; font-size: 15px; }
.brand img { border-radius: 6px; }
.links { display: flex; gap: 2px; }
.links a { padding: 6px 12px; border-radius: 8px; font-size: 14px; color: var(--muted); transition: color 0.15s, background 0.15s; }
.links a:hover { color: var(--text); background: var(--surface-2); }
.links a.router-link-exact-active { color: var(--text); background: var(--surface-2); }
.actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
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
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}
.icon-btn:hover { color: var(--text); background: var(--surface-2); border-color: var(--border); }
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

@media (max-width: 760px) {
  .nav { grid-template-columns: auto 1fr auto; padding-left: 12px; }
  .brand span, .btn { display: none; }
  .links { justify-content: center; }
  .links a { padding: 6px 9px; }
}
</style>
