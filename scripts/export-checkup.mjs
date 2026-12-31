import { readFileSync, writeFileSync } from 'node:fs'
import { evidence } from '../worker/evidence.js'
const [, , input, output] = process.argv
if (!input || !output) throw Error('Usage: node scripts/export-checkup.mjs input.json output.json')
const { result, startedAt, environment } = JSON.parse(readFileSync(input, 'utf8'))
writeFileSync(output, JSON.stringify(evidence(result, startedAt, environment), null, 2) + '\n', {
  flag: 'wx',
  mode: 0o600,
})
