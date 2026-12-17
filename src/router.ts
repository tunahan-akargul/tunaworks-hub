import { createRouter, createWebHistory } from 'vue-router'
import seo from './seo.json'
import HomeView from './views/HomeView.vue'

const meta = (path: keyof typeof seo) => seo[path]

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? { el: to.hash, behavior: 'smooth' } : { top: 0 }),
  routes: [
    { path: '/', component: HomeView, meta: meta('/') },
    { path: '/games', component: () => import('./views/CollectionView.vue'), props: { category: 'game' }, meta: meta('/games') },
    { path: '/bloody-pineapple', component: () => import('./views/BloodyPineappleView.vue'), meta: meta('/bloody-pineapple') },
    { path: '/websites', component: () => import('./views/CollectionView.vue'), props: { category: 'website' }, meta: meta('/websites') },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('./views/NotFoundView.vue'),
      meta: { title: 'Page not found | Tunaworks', description: 'This page does not exist.' },
    },
  ],
})

router.afterEach((to) => {
  const { title, description } = to.meta as { title: string; description: string }
  document.title = title
  document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://tunaworks.site${to.path.endsWith('/') ? to.path : `${to.path}/`}`)
})
