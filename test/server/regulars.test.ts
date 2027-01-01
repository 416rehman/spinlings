// The site's 8 regulars are named ahead of time (server/src/regulars.gen.ts), because the name generator
// takes seconds of CPU the first time a Worker calls it and every page draws a regular.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { SEASON_MS, EPOCH_MS, seasonOf } from '../../plugin/hooks/core/world.ts'
import { seasonSpecies } from '../../plugin/hooks/core/species.ts'
import { nameRegulars, regulars, regularsKey } from '../../server/src/pages-world.ts'
import { REGULAR_NAMES } from '../../server/src/regulars.gen.ts'
import { buildRegulars, SEASONS } from '../../scripts/regulars.ts'

const FILE = new URL('../../server/src/regulars.gen.ts', import.meta.url)

describe('the regulars, named ahead of time', () => {
  it('are exactly what the name generator makes (if not, run: node scripts/regulars.ts)', () => {
    assert.equal(readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n'), buildRegulars())
  })

  it('cover pages without a season and every season of the next ten years', () => {
    assert.equal(Object.keys(REGULAR_NAMES).length, SEASONS + 1)
    assert.ok(seasonOf(Date.UTC(2036, 0, 1)) <= SEASONS)
    assert.equal(seasonOf(EPOCH_MS + (SEASONS - 1) * SEASON_MS), SEASONS)
    for (const season of [[], seasonSpecies(1), seasonSpecies(4), seasonSpecies(SEASONS)]) {
      assert.ok(regularsKey(season) in REGULAR_NAMES)
      assert.deepEqual(regulars(season).map(r => r.names[0]), nameRegulars(season).map(n => n[0]))
    }
  })

  it('still get names from the generator for a season the file does not hold, sharing none of its names', () => {
    const other = seasonSpecies(1).map((s, i) => (i ? s : { ...s, names: ['Dillek', 'Dilliben', 'Dillimula'] as [string, string, string] }))
    assert.ok(!(regularsKey(other) in REGULAR_NAMES))
    const names = regulars(other).flatMap(r => r.names)
    assert.equal(regulars(other).length, 8)
    const taken = new Set(other.flatMap(s => s.names))
    assert.deepEqual(names.filter(n => taken.has(n)), [])
  })
})
