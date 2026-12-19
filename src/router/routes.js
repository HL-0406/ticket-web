import Login from '@/views/login/index.vue'
import MainLayout from '@/layout/MainLayout.vue'

export default [
  { path: '/login', name: 'login', component: Login, meta: { public: true, title: '登录' } },
  {
    path: '/',
    component: MainLayout,
    redirect: '/tickets',
    children: [
      {
        path: 'tickets',
        name: 'tickets',
        component: () => import('@/views/ticket/index.vue'),
        meta: { breadcrumb: ['工单列表'] },
      },
      {
        path: 'tickets/new',
        name: 'ticket-create',
        component: () => import('@/views/ticket/create.vue'),
        meta: { breadcrumb: ['工单列表', '创建工单'] },
      },
      {
        path: 'tickets/:id',
        name: 'ticket-detail',
        component: () => import('@/views/ticket/detail.vue'),
        meta: { breadcrumb: ['工单列表', '工单详情'] },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/error/404.vue') },
]
