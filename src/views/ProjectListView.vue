<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import ProjectCard from '../components/ProjectCard.vue'
import { useProjectStore } from '../stores/projectStore'
import { calculateProjectStats } from '../utils/taskStats'
import { civilTemplate } from '../templates/civilTemplate'
import { batteryEquipmentTemplate } from '../templates/batteryEquipmentTemplate'
import { lithiumDcirTemplate, lithiumFormationTemplate, lithiumOcvTemplate, lithiumSortingTemplate } from '../templates/lithiumEquipmentTemplates'
const store = useProjectStore(); const router = useRouter(); const name = ref(''); const showNew = ref(false); const stats = (project: any) => calculateProjectStats(project.tasks)
onMounted(() => store.loadProjects())
const open = (id: string) => { store.setCurrentProject(id); router.push(`/projects/${id}/gantt`) }
const create = async (template?: 'civil' | 'battery' | 'formation' | 'ocv' | 'dcir' | 'sorting') => { const data = template === 'civil' ? civilTemplate() : template === 'battery' ? batteryEquipmentTemplate() : template === 'formation' ? lithiumFormationTemplate() : template === 'ocv' ? lithiumOcvTemplate() : template === 'dcir' ? lithiumDcirTemplate() : template === 'sorting' ? lithiumSortingTemplate() : undefined; const project = await store.createProject(name.value || data?.name || '新施工项目', data?.tasks ?? []); name.value = ''; showNew.value = false; open(project.id) }
const rename = async (project: any) => { const value = window.prompt('请输入新的项目名称', project.name); if (value) await store.renameProject(project.id, value) }
const remove = (project: any) => Modal.confirm({ title: '删除项目？', content: '删除后无法恢复，请确认。', async onOk() { await store.deleteProject(project.id); message.success('项目已删除') } })
const copy = async (project: any) => { const next = await store.duplicateProject(project); message.success('项目已复制'); open(next.id) }
</script>
<template><main class="page"><div class="shell"><header class="brand"><div><h1>施工项目甘特管理工具</h1><small>数据会说话</small></div><a-space><a-button type="primary" @click="showNew = true">＋ 新建项目</a-button><a-dropdown><a-button>导入模板⌄</a-button><template #overlay><a-menu><a-menu-item @click="create('civil')">土建施工模板</a-menu-item><a-menu-item @click="create('battery')">锂电池设备安装模板</a-menu-item><a-menu-divider /><a-menu-item @click="create('formation')">化成/分容设备研发生产模板</a-menu-item><a-menu-item @click="create('ocv')">OCV设备研发生产模板</a-menu-item><a-menu-item @click="create('dcir')">DCIR设备研发生产模板</a-menu-item><a-menu-item @click="create('sorting')">分选设备研发生产模板</a-menu-item></a-menu></template></a-dropdown></a-space></header><a-alert v-if="store.error" type="error" :message="store.error" show-icon/><a-empty v-if="!store.isLoading && !store.projects.length" description="还没有施工项目"><a-button type="primary" @click="showNew = true">创建第一个项目</a-button></a-empty><section v-else class="cards"><ProjectCard v-for="project in store.projects" :key="project.id" :project="project" :stats="stats(project)" @open="open(project.id)" @copy="copy(project)" @rename="rename(project)" @remove="remove(project)" /></section><a-modal v-model:open="showNew" title="新建施工项目" ok-text="创建" cancel-text="取消" @ok="create()"><a-input v-model:value="name" placeholder="例如：锂电池化成设备项目" /></a-modal></div></main></template>
