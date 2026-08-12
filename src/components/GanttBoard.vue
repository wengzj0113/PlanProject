<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { gantt } from 'dhtmlx-gantt'
import type { GanttTask } from '../types/project'
import { toDhtmlxTasks, toLinks } from '../utils/ganttAdapter'
import { GANTT_DATE_FORMAT } from '../utils/ganttDate'
const props = defineProps<{ tasks: GanttTask[] }>(); const emit = defineEmits<{ taskUpdate: [task: GanttTask] }>(); const host = ref<HTMLElement>(); let eventId = 0
const format = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
const configure = () => { gantt.config.date_format=GANTT_DATE_FORMAT; gantt.config.columns = [{ name:'text', label:'任务名称', tree:true, width:'*' }, { name:'start_date', label:'开始', align:'center', width:90 }, { name:'end_date', label:'结束', align:'center', width:90 }, { name:'progress', label:'进度', align:'center', width:60 }]; gantt.config.scale_unit='week'; gantt.config.date_scale='%m月%d日'; gantt.config.subscales=[{unit:'day',step:1,date:'%d'}]; gantt.config.drag_move=true; gantt.config.drag_resize=true; gantt.templates.task_class=(_start:any,_end:any,task:any)=>task.progress<100&&new Date()>task.end_date?'task-delayed':'' }
const render = () => { if (!host.value) return; gantt.clearAll(); gantt.parse({ data: toDhtmlxTasks(props.tasks), links: toLinks(props.tasks) }) }
onMounted(() => { if (!host.value) return; configure(); gantt.init(host.value); eventId=gantt.attachEvent('onAfterTaskUpdate',(id:string)=>{ const task=gantt.getTask(id); if(gantt.getChildren(id).length === 0) emit('taskUpdate',{...task,start_date:format(task.start_date),end_date:format(task.end_date)}); return true }); render() }); watch(()=>props.tasks,render,{deep:true}); onBeforeUnmount(()=>{ if(eventId) gantt.detachEvent(eventId); gantt.clearAll() })
</script>
<template><div ref="host" class="gantt-host" /></template>
