<script setup lang="ts">
import type { Project } from '../data/projects'

defineProps<{ project: Project }>()
</script>

<template>
  <a class="card" :href="project.url">
    <div class="media">
      <img
        v-if="project.image"
        :src="project.image"
        :alt="`${project.title} preview`"
        :class="project.imageFit"
        loading="lazy"
      />
      <span v-else class="initial" aria-hidden="true">{{ project.title.charAt(0) }}</span>
    </div>
    <div class="body">
      <div class="head">
        <h3>{{ project.title }}</h3>
        <span class="status" :class="project.status">
          {{ project.status === 'live' ? 'Live' : 'In progress' }}
        </span>
      </div>
      <p>{{ project.description }}</p>
      <ul class="tags">
        <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
      </ul>
    </div>
  </a>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: var(--shadow);
  transition: transform 0.2s, border-color 0.2s;
}
.card:hover {
  transform: translateY(-3px);
  border-color: var(--primary);
}
.media {
  aspect-ratio: 16 / 9;
  background: var(--surface-2);
  display: grid;
  place-items: center;
}
.media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.media img.contain {
  object-fit: contain;
  padding: 0.75rem;
}
.initial {
  font-size: 3rem;
  font-weight: 700;
  color: var(--primary);
}
.body {
  padding: 1.1rem 1.25rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  flex: 1;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}
h3 {
  margin: 0;
  font-size: 1.15rem;
}
p {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.95rem;
  flex: 1;
}
.status {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  white-space: nowrap;
  background: var(--surface-2);
  color: var(--text-muted);
}
.status.live {
  background: color-mix(in srgb, var(--primary) 15%, transparent);
  color: var(--primary);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.tags li {
  font-size: 0.75rem;
  padding: 0.15rem 0.6rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  color: var(--text-muted);
}
</style>
