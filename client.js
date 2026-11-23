/**
 * Browser half of `dsh-close-shortcuts`.
 *
 * DeepSeek Harness 0.2.2 binds one command, `page.close`, to Mod+W and gives it
 * two jobs: close the focused right-sidebar page, and — when no sidebar page
 * owns focus — close the Desktop window. This module keeps the page-close job
 * on Mod+W and moves the window close to its own `window.close` command on
 * Mod+Shift+W (Ctrl+Shift+W off macOS).
 *
 * Harness has no public seam for rewriting another plugin's command, so the
 * `page.close` resolver is wrapped in place: the original resolver still makes
 * every decision about modals, stale targets and closeable pages, and this
 * module only vetoes the single outcome that would close the window. The
 * wrapper is re-applied whenever the command catalog changes, because the
 * owning plugin may register a fresh command object on reload, and it is
 * removed when this plugin unloads.
 *
 * The File menu's explicit "Close Page or Window" item keeps closing the window
 * when no page is focused: an explicit menu action is not a keyboard binding.
 */

window.__ModuleLoader__.load({
  id: '@miorin/dsh-close-shortcuts',
  factory() {
    const NS = 'dsh-close-shortcuts'
    const PAGE_CLOSE = 'page.close'
    const WINDOW_CLOSE = 'window.close'
    const WINDOW_CLOSE_BINDING = { code: 'KeyW', modifiers: ['primary', 'shift'] }
    const LABELS = {
      en: { closeWindow: 'Close window' },
      zh: { closeWindow: '关闭窗口' },
      ja: { closeWindow: 'ウィンドウを閉じる' },
      es: { closeWindow: 'Cerrar ventana' },
      fr: { closeWindow: 'Fermer la fenêtre' },
      de: { closeWindow: 'Fenster schließen' },
      ru: { closeWindow: 'Закрыть окно' },
      pt: { closeWindow: 'Fechar janela' },
    }

    return {
      inject: ['shortcuts', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, LABELS), `${NS}: locale`)
        // The window belongs to the Desktop shell; a browser page keeps its own bindings.
        if (ctx.shortcuts.runtime !== 'desktop') return

        const t = ctx.locale.bind(NS)

        ctx.effect(() => {
          try {
            return ctx.shortcuts.register({
              id: WINDOW_CLOSE,
              label: () => t('closeWindow'),
              aliases: ['close window', 'window'],
              defaults: {
                'desktop:macos': WINDOW_CLOSE_BINDING,
                'desktop:windows': WINDOW_CLOSE_BINDING,
                'desktop:linux': WINDOW_CLOSE_BINDING,
              },
              regions: ['page', 'editable', 'terminal'],
              modals: [],
              resolve: context => {
                // An open dialog owns input; Escape dismisses it.
                if (context.modal !== null) return { status: 'pass' }
                return { status: 'handled', run: () => {
                  void Promise.resolve(ctx.shortcuts.closeWindow()).catch(error => {
                    console.error(`${NS}: window close failed`, error)
                  })
                } }
              },
            })
          } catch (error) {
            console.error(`${NS}: window.close was not registered`, error)
            return undefined
          }
        }, `${NS}: window close command`)

        const shortcuts = ctx.shortcuts

        // `page.close` ends in `shortcuts.closeWindow()` when no sidebar page owns
        // the press. A no-op reply to that one call during a keyboard close keeps
        // every other decision of the owner's resolver untouched.
        let nativeCloseWindow
        let guardedCloseWindow
        let suppressingWindowClose = 0

        const installWindowCloseSwitch = () => {
          if (nativeCloseWindow !== undefined) return
          const current = shortcuts.closeWindow
          if (typeof current !== 'function') return
          nativeCloseWindow = current
          guardedCloseWindow = function closeWindow(...args) {
            if (suppressingWindowClose > 0) return Promise.resolve()
            return nativeCloseWindow.apply(this, args)
          }
          shortcuts.closeWindow = guardedCloseWindow
        }

        const removeWindowCloseSwitch = () => {
          if (nativeCloseWindow === undefined) return
          if (shortcuts.closeWindow === guardedCloseWindow) shortcuts.closeWindow = nativeCloseWindow
          nativeCloseWindow = undefined
          guardedCloseWindow = undefined
        }

        /** Page-close command → its installed wrapper, so unload restores the owner's resolver. */
        const guards = new Map()

        const installGuard = () => {
          let commands
          try {
            commands = shortcuts.registry?.commands
          } catch (error) {
            return
          }
          if (!(commands instanceof Map)) return
          const pageClose = commands.get(PAGE_CLOSE)
          if (pageClose === undefined || typeof pageClose.resolve !== 'function') return
          // Drop wrappers whose command object the owner has already replaced.
          for (const command of [...guards.keys()]) if (command !== pageClose) guards.delete(command)
          if (guards.has(pageClose)) return
          const original = pageClose.resolve
          const guard = function resolve(context) {
            const result = original.call(this, context)
            if (result === null || typeof result !== 'object' || result.status !== 'handled') return result
            // An explicit menu action keeps its meaning; only the keyboard
            // binding is split.
            if (context === null || context === undefined || context.source === 'menu') return result
            const run = result.run
            if (typeof run !== 'function') return result
            return { status: 'handled', run() {
              suppressingWindowClose += 1
              try {
                run()
              } finally {
                suppressingWindowClose -= 1
              }
            } }
          }
          guards.set(pageClose, { original, guard })
          pageClose.resolve = guard
        }

        const removeGuards = () => {
          for (const [command, entry] of guards) {
            if (command.resolve === entry.guard) command.resolve = entry.original
          }
          guards.clear()
        }

        ctx.effect(() => {
          installWindowCloseSwitch()
          installGuard()
          const off = shortcuts.catalog.subscribe(installGuard)
          return () => {
            off()
            removeGuards()
            removeWindowCloseSwitch()
          }
        }, `${NS}: page close guard`)
      },
    }
  },
})
