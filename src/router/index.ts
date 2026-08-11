import { createRouter, createWebHashHistory } from 'vue-router'
import ProjectListView from '../views/ProjectListView.vue'
import GanttEditorView from '../views/GanttEditorView.vue'
import DashboardView from '../views/DashboardView.vue'
export default createRouter({ history: createWebHashHistory(), routes: [{ path: '/', redirect: '/projects' }, { path: '/projects', component: ProjectListView }, { path: '/projects/:projectId/gantt', component: GanttEditorView }, { path: '/projects/:projectId/dashboard', component: DashboardView }] })
