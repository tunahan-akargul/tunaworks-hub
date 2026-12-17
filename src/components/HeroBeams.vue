<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const canvas = ref<HTMLCanvasElement | null>(null)

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

// Six diagonal slabs, shaded across their width, with a stippled (grainy) dissolve at both ends.
// The cursor slides them along their axis, parallaxes them sideways and brightens the ones near it.
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uHi;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * .1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float S = max(uRes.x, 820.) / 1440.;
  vec2 c = vec2(uRes.x * .5, uRes.y * .36);
  vec2 d = vec2(.643, .766);
  vec2 n = vec2(-.766, .643);
  vec2 q = p - c;
  float u = dot(q, d) / S;
  float v = dot(q, n) / S;
  vec2 m = uMouse * uRes - c;
  float mu = clamp(dot(m, d) / S, -420., 420.);
  float mv = dot(m, n) / S;
  float grain = hash(floor(gl_FragCoord.xy));

  vec3 col = vec3(0.);
  float acc = 0.;
  for (int i = 0; i < 6; i++) {
    float k = float(i);
    float slide = mu * .3 + sin(uTime * .22 + k * 2.1) * 18.;
    float a = -290. + 60. * sin(k * 1.9) + slide;
    float b = 290. + 70. * cos(k * 1.3) + slide;
    float along = clamp((u - a) / (b - a), 0., 1.);

    // each slab gets its own silhouette: bent spine, tapered or blunt ends, slanted cuts
    float bend = sin(k * 1.3 + .5) * 34. * (along - .5) * (along - .5) * 4.;
    float vc = (k - 2.5) * 104. + (uMouse.x - .5) * (24. + k * 22.) + sin(uTime * .3 + k * 1.7) * 9. + bend;
    float tp = .5 + .5 * sin(k * 2.7);
    float blade = mix(.2, 1., smoothstep(0., .5, along)) * mix(.2, 1., smoothstep(0., .5, 1. - along));
    float hw = (44. + 10. * sin(k * 2.3 + 1.)) * mix(1., blade, tp);
    float dv = (v - vc) / max(hw, 1.);
    float slant = (mod(k, 2.) < 1. ? 1. : -1.) * (50. + 30. * sin(k * 3.1));
    float ue = u - dv * slant;

    float onS = 1. - smoothstep(.95, 1., abs(dv));
    float fade = smoothstep(0., 1., (ue - a) / 230.) * smoothstep(0., 1., (b - ue) / 200.);
    float al = onS * fade;
    if (al <= 0.) continue;

    float face = smoothstep(-1., 1., dv);
    float ua = clamp((ue - a) / (b - a), 0., 1.);
    vec2 g = vec2(u - mu, v - mv);
    float glow = exp(-dot(g, g) / (2. * 240. * 240.));

    vec3 deep = uDeep;
    vec3 mid = uMid;
    vec3 hi = uHi;
    float t = face * .65 + (1. - ua) * .4 + glow * .45;
    vec3 f = mix(deep, mid, smoothstep(0., .9, t));
    f = mix(f, hi, smoothstep(.85, 1.2, t) * .5);
    f += (grain - .5) * .02; // tiny dither, only to avoid banding

    col = f * al + col * (1. - al);
    acc = al + acc * (1. - al);
  }
  gl_FragColor = vec4(col * .92, acc * .92);
}`

let raf = 0
let skip = false
const lowPower = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
let cleanup: () => void = () => {}

onMounted(() => {
  const el = canvas.value
  if (!el) return
  const gl = el.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true })
  if (!gl) {
    el.style.display = 'none'
    return
  }

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    el.style.display = 'none'
    return
  }
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const U = (n: string) => gl.getUniformLocation(prog, n)
  const uRes = U('uRes'),
    uDpr = U('uDpr'),
    uTime = U('uTime'),
    uMouse = U('uMouse')
  const uDeep = U('uDeep'),
    uMid = U('uMid'),
    uHi = U('uHi')

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const target = { x: 0.5, y: 0.4 }
  const cur = { x: 0.5, y: 0.4 }
  let lastMove = -1e9
  let visible = true
  let w = 0
  let h = 0
  let dpr = 1

  const resize = () => {
    const r = el.getBoundingClientRect()
    // phones render the shader at 1x: the grain-free slabs are soft, so nobody can tell, and it is far cheaper
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1 : 1.5)
    w = r.width
    h = r.height
    el.width = Math.max(1, Math.round(w * dpr))
    el.height = Math.max(1, Math.round(h * dpr))
    gl.viewport(0, 0, el.width, el.height)
  }

  const hex = (name: string): [number, number, number] => {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('#', '')
    return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number]
  }
  const setColors = () => {
    gl.uniform3f(uDeep, ...hex('--slab-deep'))
    gl.uniform3f(uMid, ...hex('--slab-mid'))
    gl.uniform3f(uHi, ...hex('--slab-hi'))
  }
  setColors()

  const draw = (t: number) => {
    gl.uniform2f(uRes, w, h)
    gl.uniform1f(uDpr, dpr)
    gl.uniform1f(uTime, t)
    gl.uniform2f(uMouse, cur.x, cur.y)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect()
    target.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    target.y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    lastMove = performance.now()
  }

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!visible) return
    // phones: draw every other frame, the slabs move slowly enough that nobody can tell
    if (lowPower && (skip = !skip)) return
    const t = now / 1000
    if (now - lastMove > 2500) {
      // idle: the light slowly wanders on its own
      target.x = 0.5 + Math.sin(t * 0.35) * 0.28
      target.y = 0.4 + Math.cos(t * 0.27) * 0.2
    }
    cur.x += (target.x - cur.x) * 0.06
    cur.y += (target.y - cur.y) * 0.06
    draw(t)
  }

  resize()
  const ro = new ResizeObserver(() => {
    resize()
    if (reduced) draw(0)
  })
  ro.observe(el)

  if (reduced) {
    draw(0)
    cleanup = () => ro.disconnect()
    return
  }

  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
  io.observe(el)
  window.addEventListener('pointermove', onMove, { passive: true })
  raf = requestAnimationFrame(frame)
  cleanup = () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    ro.disconnect()
    io.disconnect()
  }
})

onBeforeUnmount(() => cleanup())
</script>

<template>
  <canvas ref="canvas" class="beams" aria-hidden="true" />
</template>

<style scoped>
.beams {
  position: absolute;
  inset: 0 0 auto;
  width: 100%;
  height: 560px;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 45%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, #000 45%, transparent 100%);
}
</style>
