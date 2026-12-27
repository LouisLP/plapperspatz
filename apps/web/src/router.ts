import { createRouter, createWebHistory } from 'vue-router'
import TodayView from './views/TodayView.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  routes: [
    { path: '/', name: 'today', component: TodayView },
    {
      path: '/lessons',
      name: 'lessons',
      component: () => import('./views/LessonsView.vue'),
    },
    {
      path: '/vocab',
      name: 'vocab',
      component: () => import('./views/VocabView.vue'),
    },
    {
      path: '/reference',
      name: 'reference',
      component: () => import('./views/ReferenceView.vue'),
    },
    {
      path: '/reference/:id',
      name: 'reference-page',
      component: () => import('./views/ReferencePageView.vue'),
      props: true,
    },
    {
      path: '/:path(.*)*',
      redirect: { name: 'today' },
    },
  ],
})
