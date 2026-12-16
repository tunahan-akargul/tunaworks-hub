<script setup lang="ts">
import { projects } from './data/projects'
import ProjectCard from './components/ProjectCard.vue'
import ThemeToggle from './components/ThemeToggle.vue'

const year = new Date().getFullYear()
</script>

<template>
  <header class="nav">
    <div class="container nav-inner">
      <a class="brand" href="/" aria-label="Tunaworks home">
        <span class="logo" aria-hidden="true">T</span>
        <span>tunaworks</span>
      </a>
      <nav class="links" aria-label="Main">
        <a href="https://tunahanakargul.site">About me</a>
        <a href="https://github.com/tunahan-akargul" rel="noopener">GitHub</a>
        <ThemeToggle />
      </nav>
    </div>
  </header>

  <main>
    <section class="hero container">
      <img
        class="avatar"
        src="/images/profile.webp"
        alt="Tunahan Akargül"
        width="180"
        height="180"
        fetchpriority="high"
      />
      <div class="hero-text">
      <p class="eyebrow">Software Developer &amp; Game Developer</p>
      <h1>Hi, I'm <span class="accent">Tunahan Akargül</span>.</h1>
      <p class="lead">
        Building games and web applications with passion. Explore my projects, games, websites.
      </p>
      <div class="cta">
        <a class="btn primary" href="#projects">View projects</a>
        <a class="btn" href="https://tunahanakargul.site">About me</a>
      </div>
      </div>
    </section>

    <section id="projects" class="container projects">
      <h2>Projects</h2>
      <div v-if="projects.length" class="grid">
        <ProjectCard v-for="p in projects" :key="p.id" :project="p" />
      </div>
      <div v-else class="empty">
        <p>New projects are on the way. Check back soon.</p>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>© {{ year }} Tunahan Akargül</span>
      <a href="https://tunahanakargul.site">tunahanakargul.site</a>
    </div>
  </footer>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(10px);
  background: color-mix(in srgb, var(--bg) 80%, transparent);
  border-bottom: 1px solid var(--border);
}
.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 700;
  font-size: 1.1rem;
  text-decoration: none;
}
.logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--primary);
  color: var(--on-primary);
}
.links {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}
.links a {
  text-decoration: none;
  color: var(--text-muted);
  font-size: 0.95rem;
  transition: color 0.2s;
}
.links a:hover {
  color: var(--primary);
}

.hero {
  display: flex;
  align-items: center;
  gap: clamp(1.5rem, 5vw, 3.5rem);
  padding: clamp(3rem, 10vw, 6rem) 0 clamp(3rem, 8vw, 5rem);
}
.avatar {
  flex-shrink: 0;
  width: clamp(120px, 20vw, 180px);
  height: clamp(120px, 20vw, 180px);
  border-radius: 50%;
  object-fit: cover;
  object-position: 50% 25%;
  border: 3px solid var(--primary);
  box-shadow: var(--shadow);
}
.eyebrow {
  margin: 0 0 1rem;
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
h1 {
  margin: 0;
  font-size: clamp(2.2rem, 6vw, 4rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
}
.accent {
  color: var(--primary);
}
.lead {
  max-width: 560px;
  margin: 1.25rem 0 2rem;
  font-size: 1.15rem;
  color: var(--text-muted);
}
.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
.btn {
  display: inline-block;
  padding: 0.7rem 1.4rem;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.2s, background 0.2s;
}
.btn:hover {
  border-color: var(--primary);
}
.btn.primary {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}
.btn.primary:hover {
  background: var(--primary-hover);
}

.projects {
  padding-bottom: 5rem;
  scroll-margin-top: 80px;
}
h2 {
  margin: 0 0 1.5rem;
  font-size: 1.6rem;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}
.empty {
  padding: 3rem 1.5rem;
  text-align: center;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
}
.empty p {
  margin: 0;
}

.footer {
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 0.9rem;
}
.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 1.5rem 0;
}
.footer a {
  text-decoration: none;
}
.footer a:hover {
  color: var(--primary);
}

@media (max-width: 640px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
  }
}
@media (max-width: 480px) {
  .links {
    gap: 0.9rem;
  }
}
</style>
