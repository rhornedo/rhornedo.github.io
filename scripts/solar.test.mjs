import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

test('solar noon agrees across the graph and caption during playback and city changes', () => {
  let tick, marker
  const noop = () => {}
  const ctx = new Proxy(
    {
      fillText(text) {
        marker = text
      },
      createLinearGradient: () => ({ addColorStop: noop }),
    },
    { get: (obj, key) => obj[key] ?? noop },
  )
  const fields = {
    yearPlot: { clientWidth: 500, clientHeight: 300, getContext: () => ctx },
    city: { value: '43.65' },
  }
  const document = {
    getElementById(id) {
      return (fields[id] ??= { setAttribute: noop, style: { setProperty: noop } })
    },
    addEventListener: noop,
  }
  const script = readFileSync(new URL('../public/solar.js', import.meta.url), 'utf8')
  runInNewContext(script, {
    document,
    devicePixelRatio: 1,
    performance: { now: () => 0 },
    matchMedia: () => ({ matches: false }),
    setInterval: noop,
    cancelAnimationFrame: noop,
    requestAnimationFrame: (callback) => (tick = callback),
    ResizeObserver: class {
      observe() {}
    },
    IntersectionObserver: class {
      constructor(callback) {
        this.observe = () => callback([{ isIntersecting: true }])
      }
    },
  })
  assert.equal(marker, '69.8°')
  fields.day.value = 100
  fields.day.oninput()
  fields.motion.onclick()
  for (let ms = 40; ms <= 400; ms += 40) {
    if (ms === 200) {
      fields.city.value = '19.43'
      fields.city.onchange()
    }
    tick(ms)
    assert.equal(marker, fields.angle.textContent)
  }
  assert.ok(fields.day.value < 100)
})
