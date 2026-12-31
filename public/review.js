const rows = Array.from(document.querySelectorAll('#example tbody tr'))
function calculate() {
  const once = document.querySelector('input[name=method]:checked').value === 'unique'
  const counted = new Set()
  let total = 0
  let hits = 0
  for (const row of rows) {
    row.hidden = once && counted.has(row.dataset.id)
    if (row.hidden) continue
    counted.add(row.dataset.id)
    total++
    if (row.dataset.match === 'yes') hits++
  }
  document.getElementById('rate').textContent = ((100 * hits) / total).toFixed(0) + '%'
  document.getElementById('reason').textContent =
    hits +
    ' matches in ' +
    total +
    (once
      ? ' decisions. The reviewer gave exactly the same answers.'
      : ' rows. The same mistake counts twice.')
}
document
  .querySelectorAll('input[name=method]')
  .forEach((input) => input.addEventListener('change', calculate))
window.addEventListener('pageshow', calculate)
document.getElementById('print').addEventListener('click', () => window.print())
calculate()
