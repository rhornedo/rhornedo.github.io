;(() => {
  const $ = (s) => document.getElementById(s)
  const samples = [...document.querySelectorAll('[data-claim]')]
  let mode = 'long',
    active = 0
  function display() {
    for (let id of ['short', 'long']) $(id).setAttribute('aria-pressed', String(id === mode))
    const key = mode === 'long' ? 'long' : 'brief'
    samples.forEach((b, i) => {
      b.classList.toggle('miss', b.dataset[key] !== b.dataset.ref)
      b.setAttribute('aria-pressed', String(i === active))
      b.setAttribute(
        'aria-label',
        'Claim ' + (i + 1) + ' · ' + (b.dataset[key] !== b.dataset.ref ? 'error' : 'match'),
      )
    })
    const r = samples[active].dataset
    $('claimLine').textContent = '“' + r.claim + '”'
    $('resultLine').textContent = 'Model: ' + r[key] + ' · Reference: ' + r.ref
  }
  for (const id of ['short', 'long'])
    $(id).onclick = () => {
      mode = id
      display()
    }
  samples.forEach(
    (b, i) =>
      (b.onclick = () => {
        active = i
        display()
      }),
  )
  display()
  function cash() {
    const price = Number($('cost').value) / 100
    const ys = [-45000]
    for (let i = 1; i <= 30; i++) ys.push(ys[i - 1] + (price * 6500 - 135) / 1.05 ** i)
    const y = (v) => 8 + ((46000 - v) / 92000) * 120
    const curve = ys.map((v, i) => (i ? 'L' : 'M') + (6 + 9.6 * i) + ' ' + y(v)).join(' ')
    const color = ys[30] < 0 ? '#bc331d' : '#006856'
    $('axis').setAttribute('d', 'M6 ' + y(0) + ' H294')
    $('flow').setAttribute('d', curve)
    $('flow').setAttribute('stroke', color)
    $('tip').setAttribute('cx', 294)
    $('tip').setAttribute('cy', y(ys[30]))
    $('tip').setAttribute('fill', color)
    $('area').setAttribute('d', curve + ' L294 ' + y(0) + ' H6 Z')
    $('npv').textContent = ys[30].toLocaleString('en-GB', {
      style: 'currency',
      currency: 'GBP',
      maximumFractionDigits: 0,
    })
    $('npv').style.color = color
    $('tariff').textContent = '£' + price.toFixed(2)
  }
  $('cost').oninput = cash
  cash()
})()
