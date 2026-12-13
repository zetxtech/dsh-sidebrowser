import test from 'node:test'
import assert from 'node:assert/strict'
import { Config } from '../index.js'
import { describeConfiguration } from '../plugin-settings.js'

test('the exported Config schema supplies safe defaults and exposes every setting', () => {
  const parsed = Config({})
  assert.deepEqual(parsed, {
    maxReadChars: 20000,
    screenshotMaxWidth: 1568,
    enableEval: false,
    observeAfterAction: true,
    snapshotMaxChars: 8000,
    allowHtmlRead: false,
    allowStorageRead: false,
    allowNetworkBodyCapture: false,
  })

  const editor = {
    configuration: () => [{
      entry: {
        options: { id: 'dsh-sidebrowser', name: 'dsh-sidebrowser', config: {} },
        fiber: { state: 2, uid: 'fixture', runtime: { Config }, config: parsed },
      },
      inherited: {},
      override: {},
    }],
  }
  const row = describeConfiguration(editor).rows[0]
  assert.equal(row.active, true)
  const fields = row.fields.map(field => field.path[0])
  for (const name of ['enableEval', 'allowHtmlRead', 'allowStorageRead', 'allowNetworkBodyCapture', 'observeAfterAction', 'maxReadChars', 'snapshotMaxChars', 'screenshotMaxWidth']) {
    assert.ok(fields.includes(name), `missing settings field ${name}`)
  }
})
