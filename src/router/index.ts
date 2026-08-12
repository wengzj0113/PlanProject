import { createRouter, createWebHashHistory } from 'vue-router'
import ProjectListView from '../views/ProjectListView.vue'
import GanttEditorView from '../views/GanttEditorView.vue'
import DashboardView from '../views/DashboardView.vue'
import LoginView from '../views/LoginView.vue'
const router = createRouter({ history: createWebHashHistory(), routes: [{ path: '/', redirect: '/projects' }, { path: '/login', component: LoginView }, { path: '/projects', component: ProjectListView }, { path: '/projects/:projectId/gantt', component: GanttEditorView }, { path: '/projects/:projectId/dashboard', component: DashboardView }] })
router.beforeEach((to) => { if (import.meta.env.VITE_DATA_MODE === 'api' && to.path !== '/login' && !sessionStorage.getItem('construction-gantt.access-token')) return '/login' })
export default router
