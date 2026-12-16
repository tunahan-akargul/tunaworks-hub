<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="nf">
    <p class="code">404</p>
    <h1>This page doesn't exist.</h1>
    <p class="sub">It may have moved, or the link is wrong.</p>
    <div class="links">
      <RouterLink class="btn" to="/">Back home</RouterLink>
      <RouterLink class="ghost" to="/games">Games</RouterLink>
      <RouterLink class="ghost" to="/websites">Websites</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.nf { display: flex; flex-direction: column; align-items: center; padding: 200px 24px 140px; text-align: center; }
.code { margin: 0 0 14px; font-family: var(--font-mono); font-size: 14px; color: var(--accent); }
h1 { margin: 0; font-size: clamp(30px, 6vw, 48px); font-weight: 600; letter-spacing: -0.04em; line-height: 1.1; }
.sub { margin: 14px 0 0; color: var(--muted); }
.links { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 32px; }
.btn, .ghost { padding: 9px 16px; border-radius: 8px; font-size: 14px; font-weight: 500; transition: opacity 0.15s, background 0.15s; }
.btn { background: var(--light-btn); color: var(--on-light); }
.btn:hover { opacity: 0.85; }
.ghost { border: 1px solid var(--border); }
.ghost:hover { background: var(--surface-2); }
</style>
