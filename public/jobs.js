;(() => {
  const buttons = [...document.querySelectorAll('[data-job]')],
    tabs = [...document.querySelectorAll('[data-topic]')],
    panels = [...document.querySelectorAll('article.job')],
    all = document.getElementById('openAll')
  let topic = 'all',
    active = 2
  const match = (d) => topic === 'all' || d.dataset.subject.split(' ').includes(topic)
  function label() {
    const items = [...panels[active].querySelectorAll('.workitem')].filter(match)
    all.hidden = items.length < 2
    all.textContent = items.every((x) => x.open) ? 'Collapse examples' : 'Show all examples'
  }
  function change(next) {
    buttons.forEach((b, i) => {
      b.hidden = ![...panels[i].querySelectorAll('.workitem')].some(match)
    })
    active = buttons[next] && !buttons[next].hidden ? next : buttons.findIndex((b) => !b.hidden)
    tabs.forEach((b) => b.setAttribute('aria-pressed', String(topic === b.dataset.topic)))
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === active))
      const panel = panels[i]
      panel.hidden = i !== active
      const items = panel.querySelectorAll('.workitem')
      let first = true
      for (const item of items) {
        item.hidden = !match(item)
        item.open = first && !item.hidden
        if (item.open) first = false
      }
    })
    document.getElementById('workState').textContent =
      buttons.filter((b) => !b.hidden).length +
      ' employers. Showing ' +
      panels[active].querySelector('h3').textContent.trim()
    const params = new URLSearchParams()
    params.set('focus', topic)
    params.set(
      'company',
      panels[active].querySelector('h3').textContent.trim().toLowerCase().replaceAll(' ', '-'),
    )
    document.getElementById('viewLink').href = '?' + params.toString() + '#work'
    label()
  }
  const initial = new URLSearchParams(location.search).get('focus')
  if (tabs.some((b) => b.dataset.topic === initial)) topic = initial
  tabs.forEach(
    (b) =>
      (b.onclick = () => {
        topic = b.dataset.topic
        change(topic === 'energy' ? 3 : topic === 'lead' ? 1 : 2)
      }),
  )
  buttons.forEach((b, i) => (b.onclick = () => change(i)))
  all.onclick = () => {
    const expand = all.textContent.startsWith('Show')
    for (const d of panels[active].querySelectorAll('.workitem')) if (match(d)) d.open = expand
    label()
  }
  for (let item of document.querySelectorAll('.workitem')) item.addEventListener('toggle', label)
  const company = new URLSearchParams(location.search).get('company')
  const preferred = panels.findIndex(
    (el) =>
      el.querySelector('h3').textContent.trim().toLowerCase().replaceAll(' ', '-') === company,
  )
  change(preferred >= 0 ? preferred : topic === 'lead' ? 1 : topic === 'energy' ? 3 : active)
})()
