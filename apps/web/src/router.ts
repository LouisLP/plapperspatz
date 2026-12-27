import { createRouter, createWebHistory } from 'vue-router'
import TodayView from './views/TodayView.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, from, savedPosition) => savedPosition ?? (to.path !== from.path && { top: 0 }),
  routes: [
    { path: '/', name: 'today', component: TodayView },
    {
      path: '/session',
      name: 'session',
      component: () => import('./views/SessionView.vue'),
    },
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
      path: '/vocab/:id',
      name: 'vocab-entry',
      component: () => import('./views/VocabEntryView.vue'),
      props: true,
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
