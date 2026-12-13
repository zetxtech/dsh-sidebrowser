import test from 'node:test'
import assert from 'node:assert/strict'
import { clientHarness, hostHarness } from './harness.mjs'

const exec = () => ({ agent: {}, signal: new AbortController().signal })

test('Host and Client navigation accept only absolute HTTP and HTTPS URLs', async () => {
  const calls = []
  const host = hostHarness({}, async (_platform, _provider, method, input) => {
    calls.push({ method, input })
    return { transportVersion: 1, ok: true, value: {} }
  })
  const invalid = ['javascript:alert(1)', 'file:///etc/passwd', 'data:text/html,hello', 'ftp://example.com', '//example.com', 'not a url']
  try {
    for (const url of invalid) {
      await assert.rejects(host.tools.get('browser_navigate').execute({ url }, exec()), /HTTP and HTTPS|valid absolute/)
    }
    assert.equal(calls.length, 0)
  } finally { host.dispose() }

  const h = clientHarness()
  try {
    for (const url of invalid) await assert.rejects(h.driver.navigate('A', { url }), /HTTP and HTTPS|valid absolute/)
  } finally { await h.close() }
})

test('HTML, Storage and network body access are independently disabled by default', async () => {
  const calls = []
  const h = hostHarness({}, async (_platform, _provider, method, input) => {
    calls.push({ method, input })
    return { transportVersion: 1, ok: true, value: {} }
  })
  try {
    await assert.rejects(h.tools.get('browser_read').execute({ mode: 'html' }, exec()), /allowHtmlRead/)
    await assert.rejects(h.tools.get('browser_dev_storage').execute({}, exec()), /allowStorageRead/)
    await assert.rejects(h.tools.get('browser_dev_debug').execute({ action: 'start', captureBodies: true }, exec()), /allowNetworkBodyCapture/)
    assert.equal(calls.length, 0)
  } finally { h.dispose() }
})

test('explicitly enabled HTML, Storage and network body permissions reach their providers', async () => {
  const calls = []
  const h = hostHarness({ allowHtmlRead: true, allowStorageRead: true, allowNetworkBodyCapture: true }, async (_platform, _provider, method, input) => {
    calls.push({ method, input })
    return { transportVersion: 1, ok: true, value: {} }
  })
  try {
    await h.tools.get('browser_read').execute({ mode: 'html' }, exec())
    await h.tools.get('browser_dev_storage').execute({}, exec())
    await h.tools.get('browser_dev_debug').execute({ action: 'start', captureBodies: true }, exec())
    assert.deepEqual(calls.map(call => call.method), ['read', 'storage', 'debug'])
  } finally { h.dispose() }
})

test('raw Cordis Inspect queries cannot bypass capability gates', () => {
  const h = hostHarness()
  try {
    const guard = h.guards[0]
    const current = (method, input) => guard({ name: 'cordis_inspect', arguments: { query: { platform: 'client', provider: 'DSHSideBrowser', method, input } } })
    const legacy = (method, input) => guard({ name: 'cordis_inspect_query', arguments: { platform: 'client', provider: 'DSHSideBrowser', method, input } })
    assert.match(current('read', { mode: 'html' }), /allowHtmlRead/)
    assert.match(current('storage', {}), /allowStorageRead/)
    assert.match(current('debug', { action: 'start', captureBodies: true }), /allowNetworkBodyCapture/)
    assert.match(legacy('storage', {}), /allowStorageRead/)
    assert.equal(current('read', { mode: 'text' }), undefined)
  } finally { h.dispose() }
})

test('extracted links, page URLs and iframe sources redact sensitive parameters', async () => {
  const h = clientHarness('<a href="https://example.com/path?token=link-secret&state=link-state&keep=1">Private link</a><iframe src="https://frame.example/embed?access_token=frame-secret&public=1"></iframe>')
  try {
    h.guest.history.replaceState({}, '', '/?session_id=page-secret&ok=1#access_token=hash-secret')
    const links = await h.driver.extract('A', { kind: 'links' })
    const snapshot = await h.driver.snapshot('A', {})
    const inspected = await h.provider.query('inspect', { selector: 'a' }, { sessionId: 'A' })
    assert.equal(inspected.ok, true)
    const inspectedHref = inspected.value.attributes.find(attr => attr.name === 'href').value
    assert.equal(new URL(inspectedHref).searchParams.get('token'), '[redacted]')
    const output = JSON.stringify({ links, snapshot, inspected })
    for (const secret of ['link-secret', 'link-state', 'frame-secret', 'page-secret', 'hash-secret']) assert.ok(!output.includes(secret))
    assert.equal(new URL(links.items[0].href).searchParams.get('token'), '[redacted]')
    assert.equal(new URL(links.items[0].href).searchParams.get('state'), '[redacted]')
    assert.equal(new URL(snapshot.frames[0].src).searchParams.get('access_token'), '[redacted]')
    assert.equal(new URL(snapshot.url).searchParams.get('session_id'), '[redacted]')
    assert.equal(new URL(snapshot.url).hash, '#[redacted]')
  } finally { await h.close() }
})

test('DOM actions reject covered targets and non-text input controls', async () => {
  const h = clientHarness('<button id="target">Save</button><div id="overlay" data-hit>Overlay</div><input id="flag" type="checkbox"><input id="upload" type="file">')
  try {
    h.guest.document.elementFromPoint = () => h.guest.document.querySelector('#overlay')
    await assert.rejects(h.driver.act('A', { action: 'click', selector: '#target', inputMode: 'dom' }), /covered by another element/)
    h.guest.document.elementFromPoint = () => h.guest.document.querySelector('#flag')
    await assert.rejects(h.driver.act('A', { action: 'type', selector: '#flag', text: 'yes', inputMode: 'dom' }), /does not accept typed text/)
    h.guest.document.elementFromPoint = () => h.guest.document.querySelector('#upload')
    await assert.rejects(h.driver.act('A', { action: 'type', selector: '#upload', text: 'file.txt', inputMode: 'dom' }), /does not accept typed text/)
  } finally { await h.close() }
})
