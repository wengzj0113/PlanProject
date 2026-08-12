import { describe, expect, it } from 'vitest'
import { parseDate } from '../../src/utils/date'
import { toDhtmlxTasks } from '../../src/utils/ganttAdapter'
describe('gantt adapter', () => { it('passes local Date objects so the gantt grid matches project dates', () => { const [task] = toDhtmlxTasks([{ id: 'a', text: 'A', parent: 0, start_date: '2026-07-04', end_date: '2026-09-04', progress: 0, responsible: '' }]); expect(task.start_date).toEqual(parseDate('2026-07-04')); expect(task.end_date).toEqual(parseDate('2026-09-04')) }) })
