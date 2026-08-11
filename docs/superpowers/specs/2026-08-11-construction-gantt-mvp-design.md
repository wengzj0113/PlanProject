# 施工甘特图项目管理 H5 MVP 设计

## 1. 目标与范围

本项目实现一个面向建筑、设备工程场景的 Vue 3 H5 施工甘特图工具，标语为“数据会说话”。MVP 采用浏览器本地存储，支持微信公众号内置浏览器、Chrome 和 Edge 的基础使用，并为后续私有化后端接入保留 repository 接口。

MVP 包含：

- 项目新建、复制、重命名和删除
- 项目列表与最近使用信息
- 三级 WBS 任务树
- 任务新增、编辑、删除、同级排序和新增子任务
- 计划日期、工期、负责人、完成百分比和备注维护
- `dhtmlx-gantt` 甘特图渲染
- 横道拖拽改期、边界拖拽调整工期
- 前置任务与依赖连线
- 父级任务工期汇总
- 延期任务自动标红
- 甘特图 PNG 导出
- localStorage 自动保存与刷新恢复
- 基础手机端和 PC 端适配

暂不包含 Excel 导入导出、账号登录、多端同步、后端持久化和复杂统计分析。

## 2. 技术方案

采用 Vue 3 + Vite + TypeScript，使用 Ant Design Vue 作为通用 UI，`dhtmlx-gantt` 作为甘特内核，Pinia 管理项目状态，html2canvas 负责 PNG 截图，Axios 仅预留后续接口接入能力。

推荐保留 repository 抽象：页面和 store 只依赖 `ProjectRepository`，MVP 使用 `LocalStorageProjectRepository`，后续可替换为 Axios 实现，不改变页面交互代码。

## 3. 页面与交互

### 3.1 项目列表页

顶部展示“施工项目甘特管理工具”和“数据会说话”，提供新建项目、导入模板入口。项目卡片显示项目名称、更新时间、任务数和整体进度，可进入甘特编辑页，并执行复制、重命名和删除。

内置土建施工模板和锂电池设备安装模板。PC 端使用多列卡片，移动端使用单列卡片。

### 3.2 甘特编辑页

顶部工具栏提供返回项目、保存、撤销、重做、导出 PNG 和跳转统计。主体为左侧任务树表格、右侧甘特时间轴，支持横向滚动和日/周缩放。

任务字段包括：WBS、任务名称、负责人/班组、计划开始、计划结束、完成百分比、前置任务和备注。三级任务分别代表分部工程、分项工程和具体工序。

- 三级任务可直接拖拽横道或边界修改日期和工期。
- 父级日期由子任务最早开始和最晚结束自动汇总。
- 父级任务显示汇总横道，不作为独立施工工序输入。
- 依赖关系 MVP 支持 Finish-to-Start（FS），即前置任务完成后后置任务开始。
- 删除父级任务时确认是否级联删除子任务。
- 依赖任务不存在时提示并清除无效依赖。
- 拖拽造成依赖冲突时提示，但不自动级联修改后续任务。

移动端默认保留横向时间轴，通过横向滚动查看甘特；编辑任务使用抽屉或弹窗，工具栏按钮收纳到更多菜单。

### 3.3 统计页

根据当前项目任务树递归计算总计划工期、任务数量、完成任务数和占比、进行中、延期、未开始、整体进度。延期数量使用红色高亮；MVP 使用统计卡片和简单状态分布图。

## 4. 数据模型

```ts
interface Project {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  tasks: GanttTask[]
}

interface GanttTask {
  id: string
  text: string
  parent: string | 0
  start_date: string
  end_date: string
  progress: number
  responsible: string
  predecessor?: string
  notes?: string
}
```

日期统一使用 `YYYY-MM-DD`，不保存时分秒。任务 ID 在项目内唯一，`parent` 为 `0` 表示根任务。进度范围为 0 到 100。

## 5. 状态与数据流

页面通过 Pinia 读取当前项目。任务编辑、拖拽、依赖变化统一提交到 store；store 负责字段校验、父级日期汇总、延期判断和撤销/重做快照。repository 负责持久化，默认写入 localStorage。数据变化后自动保存，并在保存失败时提示用户导出备份或重试。

延期规则：当前日期晚于计划结束日期且任务完成度小于 100% 时标记延期。日期为空或结束早于开始时禁止保存。

## 6. 模块边界

```text
src/
├─ views/ProjectListView.vue
├─ views/GanttEditorView.vue
├─ views/DashboardView.vue
├─ components/ProjectCard.vue
├─ components/TaskEditor.vue
├─ components/GanttToolbar.vue
├─ components/GanttBoard.vue
├─ stores/projectStore.ts
├─ services/projectRepository.ts
├─ services/storageRepository.ts
├─ utils/ganttTask.ts
├─ utils/taskStats.ts
├─ utils/exportImage.ts
├─ templates/civilTemplate.ts
├─ templates/batteryEquipmentTemplate.ts
└─ router/index.ts
```

组件负责展示和用户事件，store 负责业务状态，utils 负责纯计算，repository 负责数据读写，模板文件只负责提供初始项目数据。

## 7. 验收与测试

验收必须覆盖项目生命周期、三级任务树、父级汇总、横道拖拽、工期边界调整、FS 依赖连线、延期标红、刷新恢复、PNG 导出和移动端核心操作。测试重点包括日期计算、延期判断、任务树增删改、依赖校验、localStorage 恢复和拖拽后的状态同步。最终运行 `npm run build`。

## 8. 风险与边界

- `dhtmlx-gantt` 商业授权需在部署前确认。
- 微信内置浏览器的 html2canvas 截图可能出现字体或横向滚动区域错位，需要提供重试并在真机验收。
- localStorage 只适用于前期验证，清理浏览器数据会导致本机数据丢失。
- 任务数量过大时应优先接入后端数据库。
- MVP 不做依赖自动级联，避免拖拽后产生隐式的大范围日期变更。
