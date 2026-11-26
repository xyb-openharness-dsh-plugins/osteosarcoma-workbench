import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'
import { version, displayVersion } from '../lib/version.js'

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

test('版本号与 VERSION/package.json 一致，且面板宽度与 AI 面板互补为 1', () => {
  const verFile = readFileSync(join(ROOT, 'VERSION'), 'utf8').trim()
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  assert.equal(version, verFile)
  assert.equal(pkg.version, verFile)
  assert.equal(displayVersion, 'v' + verFile)
  assert.equal(assertPanelConfig(PANEL), true)
  assert.ok(Math.abs(PANEL.businessWidth + AGENT_PANE.default - 1) < 1e-9)
})
