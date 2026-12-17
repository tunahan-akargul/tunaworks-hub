<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ phrases: string[] }>()

const text = ref(props.phrases[0] ?? '')
let timer = 0
let alive = true

const sleep = (ms: number) => new Promise<void>((r) => (timer = window.setTimeout(r, ms)))

async function run() {
  let i = 0
  text.value = ''
  while (alive) {
    const phrase = props.phrases[i % props.phrases.length]
    for (let c = 1; c <= phrase.length && alive; c++) {
      text.value = phrase.slice(0, c)
      await sleep(55 + Math.random() * 40)
    }
    await sleep(1600)
    for (let c = phrase.length - 1; c >= 0 && alive; c--) {
      text.value = phrase.slice(0, c)
      await sleep(28)
    }
    await sleep(350)
    i++
  }
}

onMounted(() => {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) run()
})
onBeforeUnmount(() => {
  alive = false
  clearTimeout(timer)
})
</script>

<template>
  <p class="tw">
    <span class="sr">{{ phrases[0] }}. {{ phrases[1] }}.</span>
    <span class="prompt" aria-hidden="true">&gt;</span>
    <span class="text" aria-hidden="true">{{ text }}</span><span class="caret" aria-hidden="true" />
  </p>
</template>

<style scoped>
.tw {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  min-height: 34px;
  padding: 4px 14px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 72%, transparent);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-family: var(--font-mono);
  font-size: 15px;
  color: var(--muted);
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.prompt {
  color: var(--accent);
}
.text {
  color: var(--text);
  white-space: pre;
}
.caret {
  width: 8px;
  height: 17px;
  margin-left: -8px;
  background: var(--accent);
  animation: blink 1.05s steps(1) infinite;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
