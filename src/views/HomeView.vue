<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import HeroBeams from '../components/HeroBeams.vue'
import ProjectSlider from '../components/ProjectSlider.vue'
import SkillsMarquee from '../components/SkillsMarquee.vue'
import TypeWriter from '../components/TypeWriter.vue'
import { useI18n } from '../i18n'

const { t, list, path, projects } = useI18n()

const phrases = computed(() => list('home.phrases'))
const words = computed(() => {
  const headline = [t('home.line1'), t('home.line2')]
  return headline.map((line, li) => ({
    line: li,
    words: line.split(' ').map((w, wi) => ({ w, i: (li ? headline[0].split(' ').length : 0) + wi })),
  }))
})

const games = computed(() => projects.value.filter((p) => p.category === 'game').length)
const sites = computed(() => projects.value.filter((p) => p.category === 'website').length)
</script>

<template>
  <div>
    <section class="hero">
      <div class="grid-bg" aria-hidden="true" />
      <HeroBeams />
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

    <section class="showcase enter" style="--d: 800ms">
      <ProjectSlider :projects="projects" />
      <div class="browse">
        <RouterLink class="ghost" :to="path('/games')">{{ t('home.browseGames') }} <span>{{ games }}</span></RouterLink>
        <RouterLink class="ghost" :to="path('/websites')">{{ t('home.browseWebsites') }} <span>{{ sites }}</span></RouterLink>
      </div>
    </section>

    <div v-reveal><SkillsMarquee /></div>
  </div>
</template>

<style scoped>
.enter { animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms) backwards; }

.hero { position: relative; padding: 150px 24px 96px; text-align: center; }
.hero-inner { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 22px; }
.avatar { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border-strong); }
h1 { margin: 0; font-size: clamp(31px, 7vw, 64px); font-weight: 600; line-height: 1.05; letter-spacing: -0.045em; }
.line { display: block; }
.w { display: inline-block; animation: word 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) calc(150ms + var(--i) * 80ms) backwards; }
@keyframes word { from { opacity: 0; filter: blur(10px); transform: translateY(14px); } }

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

.showcase { position: relative; z-index: 1; max-width: 1040px; margin: 0 auto; padding: 0 24px 88px; }
.browse { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 56px; }
.ghost {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  transition: background 0.15s, border-color 0.15s;
}
.ghost:hover { background: var(--surface-2); border-color: var(--border-strong); }
.ghost span { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }

@media (max-width: 720px) {
  .hero { padding-top: 130px; }
}
</style>
