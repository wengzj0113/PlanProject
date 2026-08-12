<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import type { GanttTask } from '../types/project'
import GanttToolbar from '../components/GanttToolbar.vue'
import GanttBoard from '../components/GanttBoard.vue'
import TaskEditor from '../components/TaskEditor.vue'
import { useProjectStore } from '../stores/projectStore'
import { getLevel, getDescendantIds } from '../utils/taskTree'
import { getTaskNumber } from '../utils/taskNumber'
import { exportGanttPng } from '../utils/exportImage'
const route = useRoute(); const router = useRouter(); const store = useProjectStore(); const selected = ref<string>(); const editorOpen = ref(false); const ganttElement = ref<HTMLElement>()
const project = computed(() => store.projects.find((item) => item.id === route.params.projectId)); const tasks = computed(() => project.value?.tasks ?? [])
onMounted(async () => { await store.loadProjects(); store.setCurrentProject(String(route.params.projectId)) })
const select = (id: string) => { selected.value = id; editorOpen.value = true }
const createTask = async (parent: string | 0) => { try { await store.addTask(parent); message.success(parent === 0 ? '已新增一级任务' : '已新增任务'); } catch (error) { message.error(error instanceof Error ? error.message : '新增失败') } }
const save = async (patch: Partial<GanttTask>) => { if (!selected.value) return; try { await store.updateTask(selected.value, patch); editorOpen.value = false; message.success('任务已保存') } catch (error) { message.error(error instanceof Error ? error.message : '保存失败') } }
const remove = (task = tasks.value.find((item) => item.id === selected.value)) => { if (!task) return; const count = getDescendantIds(tasks.value, task.id).length; Modal.confirm({ title: `删除 ${getTaskNumber(task, tasks.value)} ${task.text}？`, content: count ? `将同时删除 ${count} 个子任务，删除后无法恢复。` : '删除后无法恢复，请确认。', async onOk() { await store.deleteTask(task.id); if (selected.value === task.id) { selected.value = undefined; editorOpen.value = false } } }) }
const exportPng = async () => { if (!ganttElement.value) return; try { await exportGanttPng(ganttElement.value, `${project.value?.name ?? '施工甘特图'}.png`); message.success('图片已导出') } catch { message.error('导出失败，请重试') } }
</script>
<template>
  <div v-if="project" class="editor">
    <GanttToolbar :project-name="project.name" :can-undo="store.history.length > 0" :can-redo="store.future.length > 0" @back="router.push('/projects')" @undo="store.undo()" @redo="store.redo()" @export="exportPng" @dashboard="router.push(`/projects/${project.id}/dashboard`)" @add="createTask(0)" />
    <div ref="ganttElement" class="gantt-layout">
      <aside class="task-panel">
        <div class="task-row muted task-header"><span>任务号</span><span>任务名称</span><span>负责人</span><span>计划日期</span><span>操作</span></div>
        <div v-for="task in tasks" :key="task.id" class="task-row" :class="`level-${getLevel(task, tasks)}`" @click="select(task.id)">
          <span class="task-number">{{ getTaskNumber(task, tasks) }}</span><span class="task-name">{{ task.text }}</span><span>{{ task.responsible || '-' }}</span><span>{{ task.start_date }}<br>{{ task.end_date }}</span>
          <a-space :size="2" @click.stop><a-tooltip title="新增同级任务"><a-button type="text" size="small" @click="createTask(task.parent)">＋同级</a-button></a-tooltip><a-tooltip title="新增子任务"><a-button type="text" size="small" :disabled="getLevel(task, tasks) === 3" @click="createTask(task.id)">＋子级</a-button></a-tooltip></a-space>
        </div>
      </aside>
      <section class="gantt-panel"><GanttBoard :tasks="tasks" @task-update="save" /></section>
    </div>
    <a-drawer v-model:open="editorOpen" title="编辑任务" placement="right" :width="380"><TaskEditor :task="tasks.find(t => t.id === selected)" :tasks="tasks" @save="save" @close="editorOpen = false" /><a-divider /><a-space><a-button :disabled="!selected || getLevel(tasks.find(t => t.id === selected)!, tasks) === 3" @click="createTask(tasks.find(t => t.id === selected)?.id ?? 0)">新增子任务</a-button><a-button danger @click="remove()">删除任务</a-button></a-space></a-drawer>
  </div>
  <a-result v-else status="404" title="项目不存在"><a-button type="primary" @click="router.push('/projects')">返回项目列表</a-button></a-result>
</template>
