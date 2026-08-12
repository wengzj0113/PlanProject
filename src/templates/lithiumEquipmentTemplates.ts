import type { GanttTask, ProjectTemplate } from '../types/project'

const buildTemplate = (name: string, key: string): ProjectTemplate => {
  const phases = [
    ['研发阶段', '2026-08-11', '2026-08-31', ['需求与方案评审', '机械/电气设计', '软件与控制开发']],
    ['调试阶段', '2026-09-01', '2026-09-20', ['设备装配与接线', '单机调试', '联机联调']],
    ['试生产阶段', '2026-09-21', '2026-10-10', ['试产准备', '首件试制', '问题整改与验收']],
    ['批生产阶段', '2026-10-11', '2026-10-31', ['批量生产准备', '批量生产与质量控制', '交付资料归档']],
  ] as const
  const root = `${key}-root`
  const tasks: GanttTask[] = [{ id: root, text: name, parent: 0, start_date: phases[0][1], end_date: phases[3][2], progress: 0, responsible: '项目经理' }]
  let previous: string | undefined
  phases.forEach(([phase, start, end, children], phaseIndex) => {
    const phaseId = `${key}-phase-${phaseIndex + 1}`
    tasks.push({ id: phaseId, text: phase, parent: root, start_date: start, end_date: end, progress: 0, responsible: `${phase}负责人`, predecessor: previous })
    children.forEach((text, childIndex) => {
      const id = `${key}-task-${phaseIndex + 1}-${childIndex + 1}`
      tasks.push({ id, text, parent: phaseId, start_date: start, end_date: end, progress: 0, responsible: `${phase}负责人`, predecessor: childIndex ? `${key}-task-${phaseIndex + 1}-${childIndex}` : undefined })
      previous = id
    })
  })
  return { name, description: `${name}标准研发、调试、试生产及批生产项目模板`, tasks }
}

export const lithiumFormationTemplate = () => buildTemplate('锂电池化成/分容设备研发、调试、试生产、批生产项目', 'formation')
export const lithiumOcvTemplate = () => buildTemplate('锂电池OCV设备研发、调试、试生产、批生产项目', 'ocv')
export const lithiumDcirTemplate = () => buildTemplate('锂电池DCIR设备研发、调试、试生产、批生产项目', 'dcir')
export const lithiumSortingTemplate = () => buildTemplate('锂电池分选设备研发、调试、试生产、批生产项目', 'sorting')
