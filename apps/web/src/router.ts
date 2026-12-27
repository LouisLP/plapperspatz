import { createRouter, createWebHistory } from 'vue-router'
import { LESSON_STEPS } from './lesson/steps.ts'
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
      path: '/lessons/:id',
      name: 'lesson',
      redirect: ({ params }) => ({
        name: 'lesson-step',
        params: { ...params, step: LESSON_STEPS[0] },
      }),
    },
    {
      path: `/lessons/:id/:step(${LESSON_STEPS.join('|')})`,
      name: 'lesson-step',
      component: () => import('./views/LessonView.vue'),
      props: true,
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
      path: '/vocab/:id/edit',
      name: 'edit-word',
      component: () => import('./views/EditWordView.vue'),
      props: true,
    },
    {
      path: '/add-word',
      name: 'add-word',
      component: () => import('./views/AddWordView.vue'),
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
      name: 'not-found',
      component: () => import('./views/NotFoundView.vue'),
    },
  ],
})
