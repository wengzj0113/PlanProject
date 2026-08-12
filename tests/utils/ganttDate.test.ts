import { describe, expect, it } from 'vitest'
import { GANTT_DATE_FORMAT } from '../../src/utils/ganttDate'
describe('gantt date configuration', () => { it('uses the same YYYY-MM-DD format as project data', () => { expect(GANTT_DATE_FORMAT).toBe('%Y-%m-%d') }) })
