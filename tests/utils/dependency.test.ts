import { describe, expect, it } from 'vitest'
import { validatePredecessor } from '../../src/utils/dependency'
const tasks = [{ id: 'a', text: 'A', parent: 0 as const, start_date: '2026-08-01', end_date: '2026-08-02', progress: 100, responsible: '' }, { id: 'b', text: 'B', parent: 0 as const, start_date: '2026-08-03', end_date: '2026-08-04', progress: 0, responsible: '', predecessor: 'a' }]
describe('dependencies', () => { it('accepts a valid predecessor and rejects self dependency', () => { expect(validatePredecessor(tasks, 'b', 'a').valid).toBe(true); expect(validatePredecessor(tasks, 'a', 'a').valid).toBe(false); expect(validatePredecessor(tasks, 'b', 'missing').valid).toBe(false) }) })
