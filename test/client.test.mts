import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createObservableSource, createTestContext, loadClientBundle } from '@miorin/dsh-plugin-test-kit'

const { plugin } = loadClientBundle(new URL('../client.js', import.meta.url), {
  expectedId: '@miorin/dsh-close-shortcuts',
})

/**
 * Build the smallest faithful Client context around one `page.close` command.
 *
 * The fake owner resolver mirrors DSH's: a dialog closes the dialog, a focused
 * sidebar page closes that page, and anything else falls back to the window.
 * @param options - runtime and platform to advertise.
 * @returns the context, registered commands, and observation helpers.
 */
function harness({ runtime = 'desktop', platform = 'macos' } = {}) {
  const commands = new Map()
  const registered = []
  const closeWindowCalls = []
  const pageCloseRuns = []
  const catalog = createObservableSource([{ id: 'page.close' }])

  const shortcuts = {
    runtime,
    platform,
    catalog,
    register(command) {
      registered.push(command)
      return () => {
        const index = registered.indexOf(command)
        if (index >= 0) registered.splice(index, 1)
      }
    },
    closeWindow() {
      closeWindowCalls.push('close')
      return Promise.resolve()
    },
    registry: { commands },
  }

  const pageClose = {
    id: 'page.close',
    resolve(context) {
      if (context.modal != null) return { status: 'handled', run: () => { pageCloseRuns.push('modal') } }
      if (context.target === 'page') return { status: 'handled', run: () => { pageCloseRuns.push('page') } }
      return { status: 'handled', run: () => {
        pageCloseRuns.push('window')
        void shortcuts.closeWindow()
      } }
    },
  }
  commands.set('page.close', pageClose)

  const ctx = createTestContext()
  ctx.setService('shortcuts', shortcuts)

  return {
    ctx,
    commands,
    registered,
    closeWindowCalls,
    pageCloseRuns,
    pageClose,
    notifyCatalog() {
      catalog.set([{ id: 'page.close' }])
    },
    disposeAll() {
      ctx.disposeSync()
      ctx.assertClean([catalog])
    },
  }
}

test('registers window.close on ⌘⇧W for macOS Desktop', () => {
  const { ctx, registered, closeWindowCalls } = harness()
  plugin.apply(ctx)

  const command = registered.find(entry => entry.id === 'window.close')
  assert.ok(command, 'window.close is registered')
  assert.deepEqual(command.defaults['desktop:macos'], { code: 'KeyW', modifiers: ['primary', 'shift'] })
  assert.equal(command.defaults['desktop:windows'], undefined, 'Windows Desktop keeps its own bindings')
  assert.equal(command.defaults['desktop:linux'], undefined, 'Linux Desktop keeps its own bindings')
  assert.equal(command.defaults['web:macos'], undefined, 'the browser page keeps its own bindings')

  const resolution = command.resolve({ modal: null })
  assert.equal(resolution.status, 'handled')
  resolution.run()
  assert.equal(closeWindowCalls.length, 1)
  assert.deepEqual(command.resolve({ modal: 'settings' }), { status: 'pass' })
})

test('leaves the browser runtime untouched', () => {
  const { ctx, registered, pageClose } = harness({ runtime: 'web' })
  const original = pageClose.resolve
  plugin.apply(ctx)
  assert.equal(registered.length, 0)
  assert.equal(pageClose.resolve, original)
})

test('leaves non-macOS Desktop platforms untouched', () => {
  for (const platform of ['windows', 'linux']) {
    const { ctx, registered, pageClose } = harness({ runtime: 'desktop', platform })
    const original = pageClose.resolve
    plugin.apply(ctx)
    assert.equal(registered.length, 0, `${platform} registers no commands`)
    assert.equal(pageClose.resolve, original, `${platform} leaves page.close unwrapped`)
  }
})

test('keeps closing a focused sidebar page with Mod+W', () => {
  const { ctx, pageClose, pageCloseRuns, closeWindowCalls } = harness()
  plugin.apply(ctx)

  const result = pageClose.resolve({ modal: null, target: 'page' })
  assert.equal(result.status, 'handled')
  result.run()
  assert.deepEqual(pageCloseRuns, ['page'])
  assert.equal(closeWindowCalls.length, 0)
})

test('stops Mod+W from falling back to closing the window', () => {
  const { ctx, pageClose, pageCloseRuns, closeWindowCalls } = harness()
  plugin.apply(ctx)

  const result = pageClose.resolve({ modal: null, target: null })
  assert.equal(result.status, 'handled')
  result.run()
  assert.deepEqual(pageCloseRuns, ['window'], 'the owner resolver still decided')
  assert.equal(closeWindowCalls.length, 0, 'but the window close was vetoed')

  void ctx.shortcuts.closeWindow()
  assert.equal(closeWindowCalls.length, 1, 'outside the guarded run the window still closes')
})

test('keeps the modal and explicit menu outcomes', () => {
  const { ctx, pageClose, pageCloseRuns, closeWindowCalls } = harness()
  plugin.apply(ctx)

  const modal = pageClose.resolve({ modal: 'settings', target: null })
  assert.equal(modal.status, 'handled')
  modal.run()
  assert.deepEqual(pageCloseRuns, ['modal'])

  const menu = pageClose.resolve({ modal: null, source: 'menu', target: null })
  assert.equal(menu.status, 'handled')
  menu.run()
  assert.deepEqual(pageCloseRuns, ['modal', 'window'])
  assert.equal(closeWindowCalls.length, 1, 'an explicit menu action still closes the window')
})

test('reinstalls the guard when the owner registers a fresh command object', () => {
  const { ctx, commands, closeWindowCalls, notifyCatalog } = harness()
  plugin.apply(ctx)

  const replacement = {
    id: 'page.close',
    resolve: () => ({ status: 'handled', run: () => { void ctx.shortcuts.closeWindow() } }),
  }
  commands.set('page.close', replacement)
  notifyCatalog()

  replacement.resolve({ modal: null }).run()
  assert.equal(closeWindowCalls.length, 0)
})

test('restores the owner resolver and the close call when the plugin unloads', () => {
  const { ctx, pageClose, disposeAll, closeWindowCalls } = harness()
  const originalResolve = pageClose.resolve
  const nativeCloseWindow = ctx.shortcuts.closeWindow
  plugin.apply(ctx)

  assert.notEqual(pageClose.resolve, originalResolve)
  assert.notEqual(ctx.shortcuts.closeWindow, nativeCloseWindow)

  disposeAll()
  assert.equal(pageClose.resolve, originalResolve)
  assert.equal(ctx.shortcuts.closeWindow, nativeCloseWindow)

  pageClose.resolve({ modal: null, target: null }).run()
  assert.equal(closeWindowCalls.length, 1, 'the unguarded fallback closes the window again')
})

test('warns once and fails open without throwing when private registry.commands is unavailable', () => {
  const { ctx, pageClose, closeWindowCalls, notifyCatalog } = harness()
  delete ctx.shortcuts.registry
  const warnings: unknown[][] = []
  const origWarn = console.warn
  console.warn = (...args: unknown[]) => { warnings.push(args) }
  try {
    plugin.apply(ctx)
    notifyCatalog()
    assert.equal(warnings.length, 1)
    assert.match(String(warnings[0][0]), /registry\.commands/)
    pageClose.resolve({ modal: null, target: null }).run()
    assert.equal(closeWindowCalls.length, 1)
  } finally {
    console.warn = origWarn
  }
})
