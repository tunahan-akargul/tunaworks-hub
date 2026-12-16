import { createApp } from 'vue'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/unbounded/wght.css'
import '@fontsource/fragment-mono/latin-400.css'
import '@fontsource/fragment-mono/latin-ext-400.css'
import App from './App.vue'
import { router } from './router'
import { vReveal } from './reveal'
import './style.css'

createApp(App).use(router).directive('reveal', vReveal).mount('#app')
