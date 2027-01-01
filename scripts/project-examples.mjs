// Regenerate the two fixed, publicly reproducible examples from adjacent releases.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const project = (preferred, local) =>
  existsSync('../' + preferred) ? '../' + preferred : '../' + local
const cad = project('back-in-cad', 'Back-in-CAD')
const battery = project('two-more-hours', 'Research/Battery-duration')
const money = require('../' + cad + '/src/money.js')
const { codes, fx } = JSON.parse(readFileSync(cad + '/src/snapshot.json', 'utf8'))
const pairs = money.trials(
  fx.filter((row) => row[0] <= '2026-12-31').map((row) => [row[0], row[codes.indexOf('USD') + 1]]),
)
const compare = (fee) =>
  pairs.map(([date, change]) => {
    const { edge } = money.measure({
      principal: 10000,
      rate: 4.797,
      market: 3.16,
      fxIn: 1,
      fxOut: 1 + change,
      buyPct: fee,
      sellPct: fee,
    })
    return [date, Number(edge.toFixed(2))]
  })
const days = readFileSync(battery + '/daily.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((row) => row.split(','))
  .filter((r) => r[0] === 'NSW1' && r[3] === 'median')
const cumulative = (skip) => {
  let sum = 0
  return days.map((row) => {
    if (row[2] !== skip) sum += Number(row[12])
    return Math.round(sum)
  })
}
if (pairs.length !== 94 || days.length !== 365)
  throw Error('Check source dates before updating examples')
const data = { cad: [compare(1), compare(0.2)], storage: [cumulative(), cumulative('2026-01-10')] }
writeFileSync('src/data/examples.json', JSON.stringify(data) + '\n')
