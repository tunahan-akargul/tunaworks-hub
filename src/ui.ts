import { ref } from 'vue'

/** Shared so page-level keyboard shortcuts stand down while an overlay is open */
export const paletteOpen = ref(false)
/** id of the story to show in the story overlay, or null */
export const storyId = ref<string | null>(null)
