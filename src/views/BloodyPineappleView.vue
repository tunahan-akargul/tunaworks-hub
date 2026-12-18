<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import en from '../data/bloody-pineapple.json'
import tr from '../data/bloody-pineapple.tr.json'
import { useI18n } from '../i18n'

const { t, lang, path } = useI18n()
// Turkish overrides the text; screenshots, trailer and links are shared
const game = computed(() => (lang.value === 'tr' ? { ...en, ...tr } : en))

const shot = ref<number | null>(null)

function onKey(e: KeyboardEvent) {
  if (shot.value === null) return
  if (e.key === 'Escape') shot.value = null
  else if (e.key === 'ArrowRight') shot.value = (shot.value + 1) % game.value.screenshots.length
  else if (e.key === 'ArrowLeft') shot.value = (shot.value - 1 + game.value.screenshots.length) % game.value.screenshots.length
}
// "Watch trailer" links here with #trailer: land just below the floating navbar
function scrollToTrailer() {
  const el = document.getElementById('trailer')
  if (location.hash !== '#trailer' || !el) return
  const y = el.getBoundingClientRect().top + window.scrollY - 96
  window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  setTimeout(scrollToTrailer, 350)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="bp">
    <div class="bg" aria-hidden="true" :style="{ backgroundImage: `url(${game.poster})` }" />

    <section class="hero">
      <RouterLink class="back" :to="path('/games')">{{ t('bp.back') }}</RouterLink>
      <p class="eyebrow enter">{{ game.studio }} · {{ game.release }}</p>
      <h1 class="enter" style="--d: 80ms">{{ game.title }}</h1>
      <p class="tagline enter" style="--d: 160ms">{{ game.tagline }}</p>
      <div class="cta enter" style="--d: 240ms">
        <a class="btn" :href="game.steamUrl" target="_blank" rel="noopener">{{ t('bp.wishlist') }}</a>
      </div>
    </section>

    <div class="wrap">
      <section id="trailer" v-reveal class="trailer">
        <video :src="game.trailer" :poster="game.poster" controls preload="none" playsinline />
      </section>

      <section v-reveal class="story">
        <div v-for="s in game.sections" :key="s.heading" class="block">
          <h2>{{ s.heading }}</h2>
          <p v-for="(p, i) in s.paragraphs" :key="i">{{ p }}</p>
        </div>

        <div class="block">
          <h2>{{ t('bp.features') }}</h2>
          <ul class="features">
            <li v-for="f in game.features" :key="f">{{ f }}</li>
          </ul>
        </div>
        <p class="closing">{{ game.closing }}</p>
      </section>

      <section v-reveal>
        <h2 class="label">{{ t('bp.shots') }}</h2>
        <div class="shots">
          <button
            v-for="(src, i) in game.screenshots"
            :key="src"
            type="button"
            class="shot"
            :aria-label="`${t('bp.openShot')} ${i + 1}`"
            @click="shot = i"
          >
            <img :src="src" :alt="`${t('bp.shot')} ${i + 1}`" loading="lazy" />
          </button>
        </div>
      </section>

      <section v-reveal class="info">
        <div class="panel">
          <h2 class="label">{{ t('bp.details') }}</h2>
          <dl>
            <template v-for="[k, v] in game.details" :key="k"
              ><dt>{{ k }}</dt>
              <dd>{{ v }}</dd></template
            >
          </dl>
        </div>
        <div class="panel">
          <h2 class="label">{{ t('bp.req') }}</h2>
          <div v-for="(rows, level) in game.requirements" :key="level" class="req">
            <h3>{{ level }}</h3>
            <dl>
              <template v-for="[k, v] in rows" :key="k"
                ><dt>{{ k }}</dt>
                <dd>{{ v }}</dd></template
              >
            </dl>
          </div>
        </div>
      </section>

      <div v-reveal class="end">
        <a class="btn" :href="game.steamUrl" target="_blank" rel="noopener">{{ t('bp.wishlist') }}</a>
        <RouterLink class="ghost" :to="path('/games')">{{ t('bp.backAll') }}</RouterLink>
      </div>
    </div>

    <div v-if="shot !== null" class="lightbox" @mousedown.self="shot = null">
      <img :src="game.screenshots[shot]" :alt="`${t('bp.shot')} ${shot + 1}`" />
      <button type="button" class="lx" :aria-label="t('bp.close')" @click="shot = null">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* this page has its own blood-red accent; the rest of the site stays emerald */
.bp {
  --accent: #f43f5e;
  --glow: #e11d48;
  position: relative;
}

.enter {
  animation: rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms) backwards;
}

.bg {
  position: absolute;
  inset: 0 0 auto;
  height: 720px;
  background-size: cover;
  background-position: center;
  opacity: 0.32;
  filter: saturate(1.1);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  pointer-events: none;
}

.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 140px 24px 56px;
  text-align: center;
}
.back {
  align-self: flex-start;
  margin: 0 auto 36px 0;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--muted);
  transition:
    color 0.15s,
    background 0.15s;
}
.back:hover {
  color: var(--text);
  background: var(--surface-2);
}
.hero {
  max-width: 1120px;
  margin: 0 auto;
}
.eyebrow {
  margin: 0 0 14px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--accent);
}
h1 {
  margin: 0;
  font-family: 'Unbounded Variable', var(--font-sans);
  font-size: clamp(34px, 7vw, 72px);
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--accent);
}
.tagline {
  margin: 22px 0 0;
  max-width: 560px;
  font-size: clamp(16px, 2vw, 19px);
  color: var(--text);
  opacity: 0.85;
}
.cta {
  margin-top: 30px;
}

.btn {
  display: inline-block;
  padding: 11px 22px;
  border-radius: 10px;
  background: var(--btn-bg);
  color: var(--btn-fg);
  font-size: 15px;
  font-weight: 500;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset;
  transition: opacity 0.15s;
}
.btn:hover {
  opacity: 0.85;
}
.ghost {
  display: inline-block;
  padding: 11px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  transition:
    background 0.15s,
    border-color 0.15s;
}
.ghost:hover {
  background: var(--surface-2);
  border-color: var(--border-strong);
}

.wrap {
  position: relative;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px 100px;
  display: flex;
  flex-direction: column;
  gap: 88px;
}

.trailer {
  scroll-margin-top: 96px;
  padding: 8px;
  background: var(--surface);
  border: 1px solid color-mix(in srgb, var(--glow) 45%, transparent);
  border-radius: 16px;
  box-shadow: 0 0 70px -16px color-mix(in srgb, var(--glow) 55%, transparent);
}
.trailer video {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  background: #000;
}

.story {
  display: flex;
  flex-direction: column;
  gap: 44px;
  max-width: 680px;
  margin: 0 auto;
  width: 100%;
}
.block h2 {
  margin: 0 0 14px;
  font-size: clamp(22px, 3.4vw, 28px);
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 1.15;
}
.block p {
  margin: 0 0 12px;
  font-size: 17px;
  line-height: 1.7;
  color: var(--muted);
}
.features {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.features li {
  position: relative;
  padding-left: 26px;
  font-size: 17px;
  line-height: 1.55;
  color: var(--muted);
}
.features li::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 0.62em;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: var(--accent);
  transform: rotate(45deg);
}
.closing {
  margin: 0;
  font-size: clamp(19px, 3vw, 24px);
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.35;
}

.label {
  margin: 0 0 18px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
}
.shots {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}
.shot {
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  background: var(--surface);
  cursor: zoom-in;
  transition: border-color 0.2s;
}
.shot:hover {
  border-color: var(--border-strong);
}
.shot:nth-child(1),
.shot:nth-child(2) {
  grid-column: span 3;
}
.shot:nth-child(n + 3) {
  grid-column: span 2;
}
.shot img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.shot:hover img {
  transform: scale(1.03);
}

.info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.panel {
  padding: 26px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
}
dl {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px 22px;
  margin: 0;
  font-size: 14px;
}
dt {
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: 12px;
  padding-top: 2px;
}
dd {
  margin: 0;
}
.req + .req {
  margin-top: 22px;
  padding-top: 22px;
  border-top: 1px solid var(--border);
}
.req h3 {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 600;
}

.end {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(0, 0, 0, 0.86);
  animation: fade 0.2s ease-out;
}
.lightbox img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 10px;
}
.lx {
  position: absolute;
  top: 18px;
  right: 18px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: rgba(22, 27, 34, 0.6);
  color: #fff;
  cursor: pointer;
}
@keyframes fade {
  from {
    opacity: 0;
  }
}

@media (max-width: 760px) {
  .hero {
    padding-top: 120px;
  }
  .shots {
    grid-template-columns: repeat(2, 1fr);
  }
  .shot:nth-child(n) {
    grid-column: span 1;
  }
  .shot:nth-child(1) {
    grid-column: span 2;
  }
  .info {
    grid-template-columns: 1fr;
  }
  .wrap {
    gap: 64px;
  }
}
</style>
