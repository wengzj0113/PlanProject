import { describe, expect, it } from 'vitest'
import { getTaskNumber } from '../../src/utils/taskNumber'
const tasks = [
  { id: 'a', text: 'A', parent: 0 as const, start_date: '2026-08-01', end_date: '2026-08-02', progress: 0, responsible: '' },
  { id: 'b', text: 'B', parent: 'a', start_date: '2026-08-01', end_date: '2026-08-02', progress: 0, responsible: '' },
  { id: 'c', text: 'C', parent: 'b', start_date: '2026-08-01', end_date: '2026-08-02', progress: 0, responsible: '' },
  { id: 'd', text: 'D', parent: 'b', start_date: '2026-08-01', end_date: '2026-08-02', progress: 0, responsible: '' },
]
describe('task number', () => { it('builds a three-level number from sibling order', () => { expect(getTaskNumber(tasks[0], tasks)).toBe('1'); expect(getTaskNumber(tasks[1], tasks)).toBe('1.1'); expect(getTaskNumber(tasks[3], tasks)).toBe('1.1.2') }) })
