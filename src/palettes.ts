// Palette preview: open the dev server with ?palette=emerald (dev only, never shipped).
const palettes: Record<string, Record<string, string>> = {
  red: { '--accent': '#ff4d42', '--slab-deep': '#5c050f', '--slab-mid': '#cc172b', '--slab-hi': '#f54d5c' },
  emerald: { '--accent': '#34d399', '--slab-deep': '#033d2a', '--slab-mid': '#0a9a6b', '--slab-hi': '#3ee0a8' },
  blue: { '--accent': '#5b9bff', '--slab-deep': '#07204f', '--slab-mid': '#1f5fe0', '--slab-hi': '#5b9bff' },
  violet: { '--accent': '#a98bff', '--slab-deep': '#2a1070', '--slab-mid': '#6d3fe0', '--slab-hi': '#a98bff' },
  amber: { '--accent': '#ffa51f', '--slab-deep': '#5a2204', '--slab-mid': '#e0670f', '--slab-hi': '#ffb340' },
}

export function applyPalettePreview() {
  const name = new URLSearchParams(location.search).get('palette')
  const p = name && palettes[name]
  if (!p) return
  for (const [k, v] of Object.entries(p)) document.documentElement.style.setProperty(k, v)
}
