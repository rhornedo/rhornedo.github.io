import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const page = read('src/pages/index.astro')
const components = page + read('src/components/Work.astro') + read('src/components/Sun.astro')
const links = JSON.parse(read('src/data/projects.json'))
const featured = read('src/components/Featured.astro')
test('six runnable projects, separate from employer work', () => {
  const items = page
    .split('id="projects"')[1]
    .split('id="about"')[0]
    .replace('<Featured />', featured)
  assert.ok(items.indexOf('projects.cad') < items.indexOf('projects.battery'))
  assert.ok(items.indexOf('projects.battery') < items.indexOf('projects.solar'))
  assert.deepEqual(links, {
    cad: 'https://rhornedo.github.io/back-in-cad/',
    battery: 'https://rhornedo.github.io/two-more-hours/',
    grid: 'https://rhornedo.github.io/target-check/',
    solar: 'https://rhornedo.github.io/wattwise/',
    pair: 'https://rhornedo.github.io/paircheck/',
    match: 'https://rhornedo.github.io/cancha/',
  })
  for (const key of Object.keys(links)) assert.ok(items.includes('projects.' + key))
})
test('canonical Toronto portfolio is always in English', () => {
  assert.ok(page.includes('lang="en-CA"'))
  assert.ok(!page.match(/lang="es"|data-t\b/))
  assert.ok(!read('public/review.js').match(/localStorage|navigator\.language|URLSearchParams/))
})
test('local links resolve and the database sample uses synthetic rows', () => {
  for (const [, id] of page.matchAll(/href="#([a-z]+)"/g))
    assert.ok(components.includes('id="' + id + '"'), id)
  assert.ok(page.includes('made-up products'))
  assert.ok(read('public/score-review.sql').includes('CREATE TEMP VIEW decisions'))
})

test('All role topics are navigable and the two Cohere programmes stay separate', () => {
  const jobs = JSON.parse(read('src/data/work.json'))
  const topics = new Set(
    jobs.flatMap((job) => job.experience.flatMap((item) => item[0].split(' '))),
  )
  assert.equal(jobs.length, 7)
  assert.deepEqual([...topics].sort(), ['ai', 'data', 'energy', 'lead', 'tools'])
  for (const topic of topics) assert.ok(components.includes("['" + topic + "',"))
  assert.deepEqual(
    jobs.flatMap((job) =>
      job.experience.filter((x) => x[2].includes('23 batches')).map((x) => x[1]),
    ),
    ['Image search'],
  )
})
test('displayed pilot errors agree with recorded model outputs', () => {
  const rows = JSON.parse(read('src/data/claims.json'))
  assert.equal(rows.length, 12)
  for (const [key, falseYes, falseNo] of [
    ['baseline', 0, 2],
    ['candidate', 4, 0],
  ]) {
    const errors = rows.filter((row) => row[key] !== row.reference)
    assert.equal(errors.filter((row) => row[key] === 'Supported').length, falseYes)
    assert.equal(errors.filter((row) => row[key] === 'Review').length, falseNo)
  }
})

test('Wattwise precedes Target Check and keeps a distinct thesis archive', () => {
  const work = page.split('id="projects"')[1].split('id="about"')[0]
  assert.ok(work.indexOf('href={projects.solar}') >= 0)
  assert.ok(work.indexOf('href={projects.solar}') < work.indexOf('href={projects.grid}'))
  assert.ok(work.includes("projects.solar + 'investment/'"))
  assert.ok(work.includes('342 postal areas'))
  assert.ok(work.includes('https://github.com/rhornedo/wattwise/blob/main/ANALYSIS.md'))
  assert.ok(work.includes('54 of 342 area profiles'))
})

test('Target Check opens subtitle review and keeps the policy experiment separate', () => {
  const article = page.split('id="target-check"')[1].split('</article>')[0]
  const [studio, archive] = article.split('<details class="tcPilot">')
  assert.ok(studio.includes('href={projects.grid}'))
  assert.ok(studio.includes('Paste a script'))
  assert.ok(studio.includes("projects.grid + '#demo'"))
  assert.ok(studio.includes('https://github.com/rhornedo/target-check/blob/main/ALIGNMENT.md'))
  assert.match(studio, /100 synthetic[\s\S]*450 ms[\s\S]*2,091[\s\S]*<strong>81<\/strong>/)
  for (const scene of ['ferry', 'boat', 'mark']) {
    assert.ok(studio.includes('src="/target-' + scene + '.svg"'))
    assert.match(read('public/target-' + scene + '.svg'), /<svg\b/)
  }
  assert.ok(archive.includes("projects.grid + 'policy/'"))
  assert.ok(archive.includes('data-pilot'))
  assert.ok(archive.includes('href="/target-check.zip"'))
  for (const id of ['short', 'long', 'claimLine', 'resultLine']) {
    assert.equal(page.split('id="' + id + '"').length, 2)
  }
})
test('preview results match the USD stress test and the one-day NSW sensitivity', () => {
  const { cad, storage } = JSON.parse(read('src/data/examples.json'))
  assert.deepEqual(
    cad.map((rows) => rows.length),
    [94, 94],
  )
  assert.deepEqual(
    cad.map((rows) => rows.filter(([, amount]) => amount > 0).length),
    [59, 70],
  )
  assert.deepEqual(
    storage.map((rows) => rows.length),
    [365, 365],
  )
  assert.deepEqual(
    storage.map((rows) => rows.at(-1) - 30000),
    [5219, -1104],
  )
  assert.equal(storage[0][39], storage[1][39])
  assert.equal(Math.round(storage[0][40] - storage[1][40]), 6323)
})
