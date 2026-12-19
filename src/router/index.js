import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 守卫：无 token 访问非公开页跳 /login，并保留原路径以便登录后回跳
router.beforeEach((to) => {
  const hasToken = !!localStorage.getItem('token')
  if (!to.meta.public && !hasToken) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  // 有 token 却访问 /login，回首页
  if (to.path === '/login' && hasToken) {
    return { path: '/tickets' }
  }
})

export default router
