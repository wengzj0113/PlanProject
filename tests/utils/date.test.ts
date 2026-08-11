import { describe, expect, it } from 'vitest'
import { addDays, diffDays, isValidDateRange } from '../../src/utils/date'
describe('date utilities', () => { it('does calendar arithmetic without timezone drift', () => { expect(addDays('2026-08-11', 1)).toBe('2026-08-12'); expect(diffDays('2026-08-11', '2026-08-12')).toBe(1); expect(isValidDateRange('2026-08-11', '2026-08-12')).toBe(true); expect(isValidDateRange('2026-08-12', '2026-08-11')).toBe(false) }) })
