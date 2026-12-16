<template>
  <section class="about">
    <img src="/images/profile.webp" alt="Tunahan Akargül" width="72" height="72" />
    <h2>Hi, I'm Tunahan.</h2>
    <p>
      I'm a software developer and game developer. I build games in Unity and web apps with Vue,
      and everything on this page is something I made and shipped myself.
    </p>
    <div class="links">
      <a class="btn" href="https://www.tunahanakargul.site" target="_blank" rel="noopener">Visit my portfolio</a>
      <a class="ghost" href="https://www.tunahanakargul.site/#/contact" target="_blank" rel="noopener">Get in touch</a>
      <a class="ghost" href="https://github.com/tunahan-akargul" target="_blank" rel="noopener">GitHub</a>
      <a class="ghost" href="https://www.linkedin.com/in/tunahan-akargul/" target="_blank" rel="noopener">LinkedIn</a>
    </div>
  </section>
</template>

<style scoped>
.about {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 620px;
  margin: 0 auto;
  padding: 96px 24px 104px;
  text-align: center;
}
img { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border-strong); }
h2 { margin: 24px 0 12px; font-size: clamp(28px, 4.5vw, 40px); font-weight: 600; letter-spacing: -0.04em; line-height: 1.1; }
p { margin: 0; color: var(--muted); font-size: 16px; }
.links { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 28px; }
.btn, .ghost { padding: 8px 16px; border-radius: 8px; font-size: 14px; font-weight: 500; transition: opacity 0.15s, background 0.15s, border-color 0.15s; }
.btn { background: var(--light-btn); color: var(--on-light); box-shadow: 0 1px 0 rgba(255, 255, 255, 0.5) inset; }
.btn:hover { opacity: 0.85; }
.ghost { border: 1px solid var(--border); color: var(--text); }
.ghost:hover { background: var(--surface-2); border-color: var(--border-strong); }
</style>
