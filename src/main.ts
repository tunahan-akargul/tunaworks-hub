import { createApp } from 'vue'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/fragment-mono/latin-400.css'
import '@fontsource/fragment-mono/latin-ext-400.css'
import App from './App.vue'
import { vReveal } from './reveal'
import './style.css'

createApp(App).directive('reveal', vReveal).mount('#app')
