<script setup lang="ts">
import type { Project, ProjectStats } from '../types/project'
defineProps<{ project: Project; stats: ProjectStats }>()
defineEmits<{ open: []; copy: []; rename: []; remove: [] }>()
</script>
<template>
  <a-card class="project-card" hoverable>
    <template #title>{{ project.name }}</template>
    <template #extra><a-tag color="cyan">{{ stats.overallProgress }}%</a-tag></template>
    <p class="muted">创建人：{{ project.createdBy || '未知' }} · 最后修改：{{ project.updatedBy || '未知' }}</p>
    <p class="muted">更新时间：{{ new Date(project.updatedAt).toLocaleDateString('zh-CN') }}</p>
    <a-progress :percent="stats.overallProgress" :show-info="false" stroke-color="#0f766e" />
    <p>任务 {{ stats.totalTasks }} 个 · 延期 <span :class="{ danger: stats.delayed }">{{ stats.delayed }}</span> 个</p>
    <template #actions>
      <a-button type="link" @click="$emit('open')">进入甘特图</a-button>
      <a-dropdown>
        <a-button type="link">更多⌄</a-button>
        <template #overlay><a-menu><a-menu-item @click="$emit('copy')">复制项目</a-menu-item><a-menu-item @click="$emit('rename')">重命名</a-menu-item><a-menu-item danger @click="$emit('remove')">删除项目</a-menu-item></a-menu></template>
      </a-dropdown>
    </template>
  </a-card>
</template>
