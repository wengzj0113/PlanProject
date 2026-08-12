<script setup lang="ts">
import type { GanttTask } from '../types/project'
import { reactive, watch } from 'vue'
import { getTaskNumber } from '../utils/taskNumber'
const props = defineProps<{ task?: GanttTask; tasks: GanttTask[] }>()
const emit = defineEmits<{ save: [task: Partial<GanttTask>]; close: [] }>()
const form = reactive<Partial<GanttTask>>({})
watch(() => props.task, (task) => Object.assign(form, task ? { ...task } : {}), { immediate: true })
const save = () => emit('save', { ...form })
</script>
<template>
  <a-form layout="vertical">
    <a-form-item label="任务名称"><a-input v-model:value="form.text" /></a-form-item>
    <a-row :gutter="12"><a-col :span="12"><a-form-item label="负责人/班组"><a-input v-model:value="form.responsible" /></a-form-item></a-col><a-col :span="12"><a-form-item label="完成百分比"><a-input-number v-model:value="form.progress" :min="0" :max="100" style="width:100%" /></a-form-item></a-col></a-row>
    <a-row :gutter="12"><a-col :span="12"><a-form-item label="计划开始"><a-input v-model:value="form.start_date" placeholder="YYYY-MM-DD" /></a-form-item></a-col><a-col :span="12"><a-form-item label="计划结束"><a-input v-model:value="form.end_date" placeholder="YYYY-MM-DD" /></a-form-item></a-col></a-row>
    <a-form-item label="前置任务"><a-select v-model:value="form.predecessor" allow-clear style="width:100%"><a-select-option v-for="item in tasks.filter(t => t.id !== task?.id)" :key="item.id" :value="item.id">{{ getTaskNumber(item, tasks) }} {{ item.text }}</a-select-option></a-select></a-form-item>
    <a-form-item label="备注"><a-textarea v-model:value="form.notes" :rows="3" /></a-form-item>
    <a-space><a-button type="primary" @click="save">保存任务</a-button><a-button @click="$emit('close')">取消</a-button></a-space>
  </a-form>
</template>
