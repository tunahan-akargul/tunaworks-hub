<script setup lang="ts">
import { computed } from 'vue'
import { platformLabel, type Project } from '../data/projects'

const props = defineProps<{ project: Project; selected?: boolean; eager?: boolean }>()

const isLink = computed(() => !!props.project.url)
const sameTab = computed(() => props.project.url?.includes('.tunaworks.site'))
</script>

<template>
  <component
    :is="isLink ? 'a' : 'div'"
    class="card"
    :class="{ selected, featured: project.featured, archived: project.status === 'archived' }"
    :href="project.url"
    :target="isLink && !sameTab ? '_blank' : undefined"
    :rel="isLink && !sameTab ? 'noopener' : undefined"
    :data-id="project.id"
  >
    <div class="frame">
      <img :src="project.image" :alt="`${project.title} screenshot`" :loading="eager ? 'eager' : 'lazy'" decoding="async" />
    </div>

    <div class="body">
      <span v-if="project.featured" class="eyebrow">Featured</span>
      <div class="head">
        <h3>{{ project.title }}</h3>
        <span v-if="project.status === 'archived'" class="badge">Archived</span>
        <kbd v-else-if="selected && !project.featured" class="key head-key" aria-hidden="true">⏎</kbd>
        <svg v-else class="arrow" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 11l6-6M6 5h5v5" />
        </svg>
      </div>
      <p class="desc">{{ project.description }}</p>
      <ul class="meta">
        <li class="platform">{{ platformLabel[project.platform] }}</li>
        <li v-for="t in project.tags" :key="t">{{ t }}</li>
      </ul>
      <span v-if="project.featured && isLink" class="cta">Open {{ project.title }} <span class="key" aria-hidden="true">⏎</span></span>
    </div>
  </component>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 8px 18px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  transition: border-color 0.2s, background 0.2s;
}
a.card:hover { border-color: var(--border-strong); background: var(--surface-2); }
.card.selected { border-color: var(--accent); }

.frame {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
}
.frame img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
.archived .frame img { filter: grayscale(0.6) brightness(0.8); }

.body { display: flex; flex-direction: column; gap: 8px; padding: 0 10px; flex: 1; }
.head { display: flex; align-items: center; gap: 10px; }
h3 { margin: 0; font-size: 17px; font-weight: 600; letter-spacing: -0.02em; }
.arrow { margin-left: auto; color: var(--muted); transition: transform 0.2s, color 0.2s; }
a.card:hover .arrow { color: var(--text); transform: translate(2px, -2px); }

.badge, .head-key {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1;
}
.badge { padding: 4px 7px; border: 1px solid var(--border); border-radius: 6px; color: var(--muted); }

.desc { margin: 0; font-size: 14px; line-height: 1.55; color: var(--muted); }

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
.platform { color: var(--accent); }

.eyebrow { font-family: var(--font-mono); font-size: 12px; color: var(--accent); }
.cta {
  display: none;
  align-items: center;
  gap: 10px;
  align-self: flex-start;
  margin-top: 10px;
  padding: 8px 8px 8px 16px;
  border-radius: 8px;
  background: var(--light-btn);
  color: var(--on-light);
  font-size: 14px;
  font-weight: 500;
}
.cta .key { background: rgba(128, 128, 128, 0.25); box-shadow: none; color: inherit; }
.eyebrow { display: none; }

@media (min-width: 900px) {
  .featured { flex-direction: row; align-items: stretch; padding: 8px; gap: 28px; }
  .featured .frame { flex: 1.3; aspect-ratio: auto; min-height: 340px; }
  .featured .eyebrow, .featured .cta { display: inline-flex; }
  .featured .body { flex: 1; justify-content: center; padding: 18px 18px 18px 0; gap: 12px; }
  .featured h3 { font-size: 26px; letter-spacing: -0.03em; }
  .featured .desc { font-size: 15px; }
  .featured .meta { margin-top: 8px; }
}
</style>
