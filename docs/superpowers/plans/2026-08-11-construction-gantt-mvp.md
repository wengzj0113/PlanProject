# 施工甘特图 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从空工作区构建一个可在微信公众号 H5 中运行的施工甘特图 MVP，支持项目管理、三级 WBS、任务依赖、日期拖拽、延期标红、本地保存和 PNG 导出。

**Architecture:** 使用 Vue 3 单页应用。Pinia 作为唯一业务状态入口，纯函数负责日期、WBS、依赖和统计计算，`dhtmlx-gantt` 只负责甘特视图与交互事件，repository 负责隔离 localStorage 与未来 Axios 后端。页面组件不直接访问存储或修改任务数组。

**Tech Stack:** Vue 3, Vite, TypeScript, Vue Router, Pinia, Ant Design Vue, dhtmlx-gantt, html2canvas, Vitest, Vue Test Utils, ESLint, Prettier。

---

## 0. 实施约束

- 当前工作区为空且没有 Git 仓库；初始化项目后如需提交，需要先执行 `git init` 并设置提交身份，不能假定已有远程仓库。
- 日期只使用 `YYYY-MM-DD`，甘特内核内部若要求 Date 对象，必须在适配层转换，业务状态仍保存字符串。
- MVP 三级 WBS 的最低可操作节点为三级任务；父级任务的日期和进度由子任务汇总，不允许把父级当作独立施工工序保存。
- 依赖只实现 Finish-to-Start（FS）单前置任务，拖拽冲突只提示，不自动级联改动后续任务。
- 每个任务都使用字符串 ID；根任务的 `parent` 为 `0`。

## 文件地图

初始化后预计创建以下文件：

```text
package.json
vite.config.ts
tsconfig.json
src/
  main.ts
  App.vue
  router/index.ts
  types/project.ts
  stores/projectStore.ts
  services/projectRepository.ts
  services/storageRepository.ts
  utils/date.ts
  utils/taskTree.ts
  utils/taskStats.ts
  utils/dependency.ts
  utils/exportImage.ts
  templates/civilTemplate.ts
  templates/batteryEquipmentTemplate.ts
  views/ProjectListView.vue
  views/GanttEditorView.vue
  views/DashboardView.vue
  components/ProjectCard.vue
  components/TaskEditor.vue
  components/GanttToolbar.vue
  components/GanttBoard.vue
  styles/theme.css
tests/
  utils/date.test.ts
  utils/taskTree.test.ts
  utils/taskStats.test.ts
  utils/dependency.test.ts
  services/storageRepository.test.ts
  stores/projectStore.test.ts
```

---

### Task 1: 初始化 Vue 工程与质量工具

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`
- Create: `src/main.ts`, `src/App.vue`, `src/router/index.ts`, `src/styles/theme.css`
- Create: `vitest.config.ts`, `eslint.config.js`, `.prettierrc`

- [ ] **Step 1: 创建 Vite Vue TypeScript 工程骨架**

运行：

```powershell
npm create vite@latest . -- --template vue-ts
npm install
```

预期：生成 `src/main.ts`、`src/App.vue`、`vite.config.ts` 和基础 `package.json`。

- [ ] **Step 2: 安装运行时依赖**

```powershell
npm install vue-router pinia ant-design-vue dhtmlx-gantt html2canvas axios
npm install -D vitest @vue/test-utils jsdom eslint prettier eslint-plugin-vue typescript-eslint
```

- [ ] **Step 3: 配置路由、Pinia 和全局样式入口**

`src/main.ts` 至少包含：

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import App from './App.vue'
import router from './router'
import './styles/theme.css'
import 'ant-design-vue/dist/reset.css'
import 'dhtmlx-gantt/codebase/dhtmlxgantt.css'

createApp(App).use(createPinia()).use(Antd).use(router).mount('#app')
```

路由固定为 `/projects`、`/projects/:projectId/gantt`、`/projects/:projectId/dashboard`，根路径重定向到 `/projects`。

- [ ] **Step 4: 配置测试和构建脚本**

`package.json` 的 scripts 应包含：

```json
{
  "dev": "vite",
  "build": "vue-tsc -b && vite build",
  "test": "vitest run",
  "test:watch": "vitest",
  "lint": "eslint .",
  "format": "prettier --write ."
}
```

- [ ] **Step 5: 验证初始化**

运行 `npm run build` 和 `npm run test`。预期 build 成功，test 在没有测试文件时不报配置错误。

---

### Task 2: 建立类型、日期和模板数据

**Files:**
- Create: `src/types/project.ts`
- Create: `src/utils/date.ts`
- Create: `src/templates/civilTemplate.ts`
- Create: `src/templates/batteryEquipmentTemplate.ts`
- Test: `tests/utils/date.test.ts`

- [ ] **Step 1: 先写日期工具失败测试**

覆盖以下行为：

```ts
expect(addDays('2026-08-11', 1)).toBe('2026-08-12')
expect(diffDays('2026-08-11', '2026-08-12')).toBe(1)
expect(isValidDateRange('2026-08-11', '2026-08-12')).toBe(true)
expect(isValidDateRange('2026-08-12', '2026-08-11')).toBe(false)
```

运行 `npm run test -- tests/utils/date.test.ts`，预期先失败，因为工具尚未实现。

- [ ] **Step 2: 实现日期工具**

导出 `parseDate(value: string): Date`、`formatDate(value: Date): string`、`addDays(date: string, days: number): string`、`diffDays(start: string, end: string): number`、`isValidDateRange(start: string, end: string): boolean`。所有解析使用本地日期构造，避免 `new Date('YYYY-MM-DD')` 在不同时区产生跨日偏移。

- [ ] **Step 3: 定义项目类型**

`src/types/project.ts` 定义 `Project`、`GanttTask`、`TaskLevel`、`TaskStatus`、`ProjectStats`、`ProjectTemplate`，并让 `predecessor` 类型为 `string | undefined`。

- [ ] **Step 4: 创建两套模板**

每个模板导出 `ProjectTemplate`，至少包含三级任务链：一级“主体工程/设备集成”、二级分项、三级工序。模板日期相对当前日期生成，任务 ID 使用稳定前缀加序号；模板不得共享可变数组引用。

- [ ] **Step 5: 运行测试与构建**

运行 `npm run test -- tests/utils/date.test.ts` 和 `npm run build`，预期全部通过。

---

### Task 3: 实现任务树、父级汇总和依赖校验

**Files:**
- Create: `src/utils/taskTree.ts`
- Create: `src/utils/dependency.ts`
- Test: `tests/utils/taskTree.test.ts`, `tests/utils/dependency.test.ts`

- [ ] **Step 1: 写任务树失败测试**

测试 `getChildren(tasks, parentId)`、`getLevel(task, tasks)`、`flattenTaskTree(tasks)`、`getDescendantIds(tasks, id)`，并验证三级任务只能通过父级为二级任务的方式创建。

- [ ] **Step 2: 实现任务树纯函数**

`taskTree.ts` 导出：

```ts
getChildren(tasks, parentId): GanttTask[]
getDescendantIds(tasks, id): string[]
getLevel(task, tasks): 1 | 2 | 3
flattenTaskTree(tasks): GanttTask[]
aggregateParentFields(tasks): GanttTask[]
```

`aggregateParentFields` 对每个有子任务的节点计算最早开始、最晚结束和平均进度；不修改传入数组，返回深拷贝结果。

- [ ] **Step 3: 写依赖失败测试**

覆盖：前置任务不存在、任务依赖自身、形成环、合法 FS 依赖、前置任务未完成时的冲突提示。

- [ ] **Step 4: 实现依赖校验**

`dependency.ts` 导出 `validatePredecessor(tasks, taskId, predecessorId)` 和 `findDependencyConflict(tasks, taskId)`。校验结果使用 `{ valid: boolean; message?: string }`，不在工具层弹 UI。

- [ ] **Step 5: 验证纯函数**

运行 `npm run test -- tests/utils/taskTree.test.ts tests/utils/dependency.test.ts`，预期所有测试通过。

---

### Task 4: 实现统计计算和 localStorage repository

**Files:**
- Create: `src/utils/taskStats.ts`
- Create: `src/services/projectRepository.ts`
- Create: `src/services/storageRepository.ts`
- Test: `tests/utils/taskStats.test.ts`, `tests/services/storageRepository.test.ts`

- [ ] **Step 1: 写统计失败测试**

给定包含已完成、进行中、未开始和延期三级任务的固定数据，断言 `calculateProjectStats` 返回总任务数、状态数量、延期数、平均进度和总计划工期。统计只计算叶子任务，父级不重复计数。

- [ ] **Step 2: 实现统计函数**

导出 `calculateProjectStats(tasks, today = formatToday())`。延期规则固定为 `today > end_date && progress < 100`；未开始为 `progress === 0`，已完成为 `progress === 100`，其他为进行中。整体进度为叶子任务进度平均值。

- [ ] **Step 3: 定义 repository 接口**

```ts
export interface ProjectRepository {
  list(): Promise<Project[]>
  get(id: string): Promise<Project | undefined>
  save(project: Project): Promise<void>
  remove(id: string): Promise<void>
}
```

- [ ] **Step 4: 实现 localStorage repository**

使用固定 key `construction-gantt.projects.v1`，所有读写都通过 JSON 序列化。解析失败时返回空列表并抛出可识别错误；写入失败时保留原数据并向上抛错。`save` 按项目 ID upsert，`remove` 只删除指定项目。

- [ ] **Step 5: 写 repository 测试并运行**

使用 Vitest `localStorage` mock 测试空列表、保存、更新、删除、刷新恢复和损坏 JSON。运行 `npm run test -- tests/utils/taskStats.test.ts tests/services/storageRepository.test.ts`，预期通过。

---

### Task 5: 建立 Pinia projectStore 和撤销/重做

**Files:**
- Create: `src/stores/projectStore.ts`
- Test: `tests/stores/projectStore.test.ts`

- [ ] **Step 1: 写 store 失败测试**

覆盖 `loadProjects`、`createProject`、`duplicateProject`、`renameProject`、`deleteProject`、`setCurrentProject`、`addTask`、`updateTask`、`deleteTask`、`undo` 和 `redo`。

- [ ] **Step 2: 实现 store 状态**

状态包含 `projects`、`currentProjectId`、`isLoading`、`error`、`history`、`future`。所有任务修改先生成快照，再执行 `aggregateParentFields` 和依赖校验，最后调用 repository 保存。

- [ ] **Step 3: 实现任务操作规则**

`addTask(parentId)` 根据当前层级拒绝超过三级；`deleteTask(id, cascade)` 在 `cascade=true` 时删除全部后代；`moveTask(id, direction)` 只在同一 parent 下重排。任务保存前调用日期和 progress 校验。

- [ ] **Step 4: 实现撤销/重做**

每次成功修改保存前将旧项目放入 history，执行 undo 时把当前快照放入 future；新的修改清空 future。history 最多保留 30 个快照，避免 localStorage 和内存无限增长。

- [ ] **Step 5: 运行 store 测试**

运行 `npm run test -- tests/stores/projectStore.test.ts`，预期项目生命周期、任务树操作和撤销/重做全部通过。

---

### Task 6: 实现项目列表页

**Files:**
- Create: `src/views/ProjectListView.vue`
- Create: `src/components/ProjectCard.vue`
- Modify: `src/router/index.ts`, `src/App.vue`

- [ ] **Step 1: 接入 store 生命周期**

页面挂载时调用 `loadProjects`；没有项目时展示空状态和新建按钮；加载错误显示 Ant Design Vue 的错误提示，并保留重试。

- [ ] **Step 2: 实现 ProjectCard**

卡片只接收 `project` 和统计结果，事件只向上发出 `open`、`copy`、`rename`、`delete`。重命名使用表单校验，删除使用二次确认。

- [ ] **Step 3: 实现新建和模板导入**

新建弹窗要求项目名称非空；模板入口分别调用对应模板工厂，复制数据后写入 store。新项目成功后跳转甘特编辑页。

- [ ] **Step 4: 添加响应式样式**

PC 使用两到四列卡片，宽度小于 768px 时切换单列；所有操作按钮保证至少 40px 点击区域。

- [ ] **Step 5: 手工验收**

运行 `npm run dev`，验证创建、打开、复制、重命名、删除、刷新恢复和空状态。

---

### Task 7: 接入 dhtmlx-gantt 和甘特板

**Files:**
- Create: `src/components/GanttBoard.vue`
- Create: `src/utils/ganttAdapter.ts`
- Modify: `src/views/GanttEditorView.vue`

- [ ] **Step 1: 创建甘特适配层**

`ganttAdapter.ts` 导出 `toDhtmlxTasks(tasks)`、`fromDhtmlxTask(task)` 和 `toLinks(tasks)`。适配层负责字符串日期与甘特 Date 结构转换，业务类型不得泄漏到 UI 之外。

- [ ] **Step 2: 初始化 GanttBoard**

组件挂载时调用 `gantt.init(container)`，配置 `task_text`、`responsible`、`progress` 和日期列；卸载时调用 `gantt.clearAll()` 并移除事件监听，防止重复挂载。

- [ ] **Step 3: 配置三级树和父级汇总**

启用树形任务、父级自动汇总和只读父级日期。任务模板中将延期 class、完成度覆盖层和计划底色分离渲染。

- [ ] **Step 4: 配置拖拽事件**

监听 `onAfterTaskUpdate` 和 `onAfterLinkAdd`，将变更转换为业务任务后调用 store。MVP 只允许三级叶子任务拖拽移动和调整边界；一级、二级父级任务始终只读，由子任务自动汇总日期和进度。

- [ ] **Step 5: 配置依赖连线和冲突提示**

将合法 `predecessor` 转换为 FS link；链接新增、删除前调用依赖校验，非法操作使用 `message.error` 并恢复甘特数据。

- [ ] **Step 6: 验证核心甘特交互**

手工验证三级展开折叠、日/周缩放、横道移动、边界调整、进度覆盖、父级汇总、依赖连线和刷新恢复。

---

### Task 8: 实现任务编辑器和甘特工具栏

**Files:**
- Create: `src/components/TaskEditor.vue`
- Create: `src/components/GanttToolbar.vue`
- Modify: `src/views/GanttEditorView.vue`, `src/components/GanttBoard.vue`

- [ ] **Step 1: 实现 TaskEditor 表单**

字段为任务名称、负责人、计划开始、计划结束、进度、前置任务、备注。使用 Ant Design Vue Form；日期输入输出均为 `YYYY-MM-DD`；进度使用 0–100 数字校验。

- [ ] **Step 2: 实现层级操作**

根据当前选中任务提供新增同级、新增子任务、上移、下移和删除。新增子任务时若当前节点为三级，按钮禁用并说明“最多支持三级 WBS”。

- [ ] **Step 3: 实现工具栏**

工具栏按钮调用 store 的保存、undo、redo、PNG 导出和路由跳转；保存按钮显示最近保存时间，保存失败显示错误提示。

- [ ] **Step 4: 实现编辑页布局**

PC 使用左 30% 任务表格、右 70% 甘特；移动端左侧任务区域固定最小宽度，甘特区域允许横向滚动，编辑器使用 Drawer。

- [ ] **Step 5: 处理离开页面**

若存在未保存状态，路由离开前弹出确认；浏览器刷新通过 `beforeunload` 提示。自动保存成功后清除 dirty 标记。

---

### Task 9: 实现 PNG 导出和统计看板

**Files:**
- Create: `src/utils/exportImage.ts`
- Modify: `src/views/DashboardView.vue`, `src/views/GanttEditorView.vue`
- Test: `tests/utils/taskStats.test.ts`

- [ ] **Step 1: 实现 PNG 导出函数**

导出 `exportGanttPng(element: HTMLElement, filename: string): Promise<void>`：临时展开任务树、等待字体和布局完成、调用 `html2canvas`，使用 `canvas.toDataURL('image/png')` 生成下载链接，最后恢复原折叠状态。失败时抛出错误，不吞异常。

- [ ] **Step 2: 实现统计页**

读取当前项目和 `calculateProjectStats`，展示总工期、总任务数、完成数、完成率、进行中、延期、未开始和整体进度。任务状态分布使用 Ant Design Vue Progress/Statistic 等现有组件，避免在 MVP 引入额外图表库。

- [ ] **Step 3: 验证导出和统计**

验证至少包含一个父级、三个三级任务、一个延期任务的项目可以导出 PNG；统计卡片必须与任务变化即时同步。

---

### Task 10: 移动端适配、错误处理和端到端验收

**Files:**
- Modify: `src/styles/theme.css`, `src/views/ProjectListView.vue`, `src/views/GanttEditorView.vue`, `src/views/DashboardView.vue`, `src/components/ProjectCard.vue`, `src/components/TaskEditor.vue`, `src/components/GanttToolbar.vue`, `src/components/GanttBoard.vue`

- [ ] **Step 1: 统一移动端断点和触控尺寸**

在 `theme.css` 统一设置 768px 断点、页面内边距、按钮最小点击区域、横向滚动容器和 Drawer 宽度；不在单个组件中重复定义断点。

- [ ] **Step 2: 处理边界错误**

覆盖空项目、空任务、损坏 localStorage、非法日期、无效依赖、删除父级、截图失败、浏览器不支持下载和存储空间不足；每类错误都显示用户可理解的中文提示。QA 结果记录在本计划的验收清单中，不额外创建 QA 文件。

- [ ] **Step 3: 运行自动化检查**

按顺序运行：

```powershell
npm run test
npm run lint
npm run build
```

预期三条命令均成功退出，测试覆盖日期、任务树、依赖、统计、repository 和 store。

- [ ] **Step 4: 进行浏览器验收**

在 Chrome 和 Edge 分别验证项目创建、三级任务、依赖、拖拽、延期、刷新恢复、PNG 导出和统计；使用浏览器设备模拟检查 375px 宽度下的首页、编辑页和看板。

- [ ] **Step 5: 微信内置浏览器验收**

部署静态 dist 到测试域名后，在微信内置浏览器打开，验证触摸滚动、Drawer 编辑、日期输入、PNG 导出和 localStorage。记录 html2canvas 样式错位情况，必要时将甘特容器背景和字体显式设置为固定颜色。

- [ ] **Step 6: 形成发布包**

运行 `npm run build`，确认 `dist/` 生成；记录 dhtmlx-gantt 授权状态、浏览器兼容性、localStorage 数据丢失提示和后续后端接入点。

---

## 排期建议

按 1 名熟悉 Vue 的前端工程师估算，完成 MVP 需要 8–10 个工作日：

| 工作日 | 内容 | 产出 |
|---|---|---|
| 第 1 天 | Task 1–2 | 可运行工程、类型、日期工具、模板数据 |
| 第 2 天 | Task 3 | 三级 WBS、父级汇总、依赖校验 |
| 第 3 天 | Task 4–5 | 统计、localStorage、Pinia、撤销重做 |
| 第 4 天 | Task 6 | 项目列表页完整可用 |
| 第 5–6 天 | Task 7 | dhtmlx-gantt、三级甘特和拖拽 |
| 第 7 天 | Task 8 | 任务编辑器、工具栏、移动端编辑交互 |
| 第 8 天 | Task 9 | PNG 导出、统计看板 |
| 第 9–10 天 | Task 10 | 响应式、微信兼容、回归和发布包 |

## 验收清单

- [ ] 新建项目后可进入甘特编辑页
- [ ] 可创建完整的一级、二级、三级任务
- [ ] 父级日期和进度由子任务正确汇总
- [ ] 可编辑负责人、日期、进度、备注
- [ ] 可移动横道和调整边界，刷新后日期仍保留
- [ ] 可建立 FS 前置关系并显示连线
- [ ] 无效依赖、自依赖和循环依赖被拒绝
- [ ] 延期任务自动显示红色
- [ ] 项目列表可复制、重命名和删除
- [ ] 可导出完整甘特图 PNG
- [ ] 统计页与任务数据同步
- [ ] Chrome、Edge 和手机宽度下核心流程可用
- [ ] `npm run test`、`npm run lint`、`npm run build` 全部通过
