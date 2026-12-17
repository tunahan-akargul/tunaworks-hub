<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { isInternal, isSameSite, platformLabel, type Project } from '../data/projects'
import { useI18n } from '../i18n'
import { storyId } from '../ui'
import FitImage from './FitImage.vue'

const props = defineProps<{ project: Project; selected?: boolean; eager?: boolean }>()

const { t, path } = useI18n()
const internal = computed(() => isInternal(props.project.url))
const isLink = computed(() => !!props.project.url && !internal.value)
const sameTab = computed(() => isSameSite(props.project.url))
</script>

<template>
  <component
    :is="internal ? RouterLink : isLink ? 'a' : 'div'"
    class="card"
    :class="{ selected, glow: !!project.glow, archived: project.status === 'archived' }"
    :style="project.glow ? { '--glow': project.glow } : undefined"
    :to="internal ? path(project.url!) : undefined"
    :href="isLink ? project.url : undefined"
    :target="isLink && !sameTab ? '_blank' : undefined"
    :rel="isLink && !sameTab ? 'noopener' : undefined"
    :data-id="project.id"
  >
    <div class="frame">
      <FitImage :src="project.image" :alt="`${project.title} ${t('card.shot')}`" :eager="eager" />
    </div>

    <div class="body">
      <div class="head">
        <h2>{{ project.title }}</h2>
        <span v-if="project.status === 'archived'" class="badge">{{ t('card.archived') }}</span>
        <span v-else-if="project.status === 'soon'" class="badge soon">{{ t('card.soon') }}</span>
        <svg
          v-else
          class="arrow"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M5 11l6-6M6 5h5v5" />
        </svg>
      </div>
      <p class="desc">{{ project.description }}</p>
      <button v-if="project.story" type="button" class="story" @click.stop.prevent="storyId = project.story!">
        {{ t('card.story') }} <span aria-hidden="true">→</span>
      </button>
      <ul class="meta">
        <li class="platform">{{ platformLabel[project.platform] }}</li>
        <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
      </ul>
    </div>
  </component>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 8px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  transition:
    border-color 0.2s,
    background 0.2s,
    box-shadow 0.3s;
}
a.card:hover,
a.card.router-link-active:hover {
  border-color: var(--border-strong);
  background: var(--surface-2);
}
.card.selected {
  border-color: var(--accent);
}

/* special projects: tinted border, soft glow and a light that orbits the edge */
.card.glow {
  border-color: color-mix(in srgb, var(--glow) 45%, transparent);
  box-shadow: 0 0 36px -10px color-mix(in srgb, var(--glow) 45%, transparent);
}
a.card.glow:hover,
.card.glow.selected {
  border-color: color-mix(in srgb, var(--glow) 70%, transparent);
  box-shadow: 0 0 48px -8px color-mix(in srgb, var(--glow) 60%, transparent);
}
.card.glow::before {
  content: '';
  position: absolute;
  inset: -1px;
  padding: 1px;
  border-radius: 14px;
  background: conic-gradient(from var(--swirl), transparent 0 70%, color-mix(in srgb, var(--glow) 80%, transparent) 88%, var(--glow) 100%);
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  pointer-events: none;
  animation: orbit 6s linear infinite;
}
@keyframes orbit {
  to {
    --swirl: 360deg;
  }
}

.frame {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
}
.archived:not(.glow) .frame {
  filter: grayscale(0.6) brightness(0.8);
}

.body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 10px;
  flex: 1;
}
.head {
  display: flex;
  align-items: center;
  gap: 10px;
}
h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;
}
.arrow {
  margin-left: auto;
  color: var(--muted);
  transition:
    transform 0.2s,
    color 0.2s;
}
a.card:hover .arrow,
.card:hover .arrow {
  color: var(--text);
  transform: translate(2px, -2px);
}

.badge {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1;
}
.badge.soon {
  color: var(--glow, var(--accent));
  border-color: color-mix(in srgb, var(--glow, var(--accent)) 45%, transparent);
}
.story {
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: none;
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-decoration: underline;
  text-decoration-color: var(--border-strong);
  text-underline-offset: 4px;
  transition: text-decoration-color 0.15s;
}
.story:hover {
  text-decoration-color: var(--text);
}
.badge {
  padding: 4px 7px;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--muted);
}

.desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: var(--muted);
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  margin: auto 0 0;
  padding: 6px 0 0;
  list-style: none;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}
.platform {
  color: var(--accent);
}

@media (pointer: coarse) {
  .story {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
}
</style>
