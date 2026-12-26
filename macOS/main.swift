import AppKit
import WebKit
import UniformTypeIdentifiers

private struct Log: Decodable {
    struct Subject: Decodable {
        let id: Int
        let name: String
        let hidden: Bool?
        let archived: Bool?
    }
    struct Session: Decodable {
        let subject: Int
        let start: Int64
        let end: Int64?
    }
    let subjects: [Subject]
    let sessions: [Session]
    let dark: Bool
    let language: String?
}

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    private var window: NSWindow!
    private var web: WKWebView!
    private var status: NSStatusItem!
    private var store: Store?
    private var timerStart: Date?
    private let systemLanguage = Locale.preferredLanguages.first?.hasPrefix("en") == true ? "en" : "it"
    private lazy var language = systemLanguage
    private func label(_ italian: String, _ english: String) -> String {
        language == "en" ? english : italian
    }

    private var ready = false
    private var quitting = false
    private let index = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "ui")

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let index else {
            showError(label("Risorse di TimeLog mancanti. Ricompila l’app.", "TimeLog resources are missing. Rebuild the app."))
            NSApp.terminate(nil)
            return
        }
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "timeLog")
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1180, height: 790),
                          styleMask: [.titled, .closable, .resizable, .miniaturizable],
                          backing: .buffered, defer: false)
        window.title = "TimeLog"
        window.contentMinSize = NSSize(width: 720, height: 500)
        window.contentView = web
        window.isReleasedWhenClosed = false
        window.center()
        window.setFrameAutosaveName("TimeLogMain")
        configureMenus()
        showWindow()
        web.loadFileURL(index, allowingReadAccessTo: index.deletingLastPathComponent())
        Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.refreshClock() }
        }
    }

    @objc private func showWindow() {
        NSApp.activate(ignoringOtherApps: true)
        if window.isMiniaturized { window.deminiaturize(nil) }
        window.makeKeyAndOrderFront(nil)
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        showWindow()
        return true
    }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard ready else { return .terminateNow }
        if quitting { return .terminateLater }
        quitting = true
        web.callAsyncJavaScript("return await window.timeLogFlush()", arguments: [:], in: nil, in: .page) { result in
            self.quitting = false
            if case .success(let value) = result, value as? Bool == true {
                sender.reply(toApplicationShouldTerminate: true)
                return
            }
            let alert = NSAlert()
            alert.messageText = self.label("Non è stato possibile verificare il salvataggio.", "TimeLog could not verify that your changes were saved.")
            alert.informativeText = self.label("Se esci adesso, potresti perdere le ultime modifiche.", "If you quit now, you may lose your latest changes.")
            alert.addButton(withTitle: self.label("Resta in TimeLog", "Stay in TimeLog"))
            alert.addButton(withTitle: self.label("Esci comunque", "Quit anyway"))
            sender.reply(toApplicationShouldTerminate: alert.runModal() == .alertSecondButtonReturn)
        }
        return .terminateLater
    }

    private func showError(_ message: String) {
        let alert = NSAlert()
        alert.messageText = "TimeLog"
        alert.informativeText = message
        alert.runModal()
    }

    private func configureMenus() {
        let bar = NSMenu()
        func submenu(_ title: String) -> NSMenu {
            let item = bar.addItem(withTitle: title, action: nil, keyEquivalent: "")
            let menu = NSMenu(title: title)
            item.submenu = menu
            return menu
        }
        let app = submenu("TimeLog")
        app.addItem(withTitle: label("Informazioni su TimeLog", "About TimeLog"), action: #selector(NSApp.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        app.addItem(.separator())
        addCommand(app, label("Impostazioni…", "Settings…"), "page:settings", ",")
        app.addItem(withTitle: label("Nascondi TimeLog", "Hide TimeLog"), action: #selector(NSApp.hide(_:)), keyEquivalent: "h")
        app.addItem(withTitle: label("Esci da TimeLog", "Quit TimeLog"), action: #selector(NSApp.terminate(_:)), keyEquivalent: "q")
        let file = submenu("File")
        addCommand(file, label("Nuova materia…", "New Subject…"), "new", "n")
        addCommand(file, label("Esporta sessioni…", "Export Sessions…"), "export", "e")
        file.addItem(.separator())
        file.addItem(withTitle: label("Chiudi finestra", "Close Window"), action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        let edit = submenu(label("Modifica", "Edit"))
        for (title, action, key) in [(label("Annulla", "Undo"), "undo:", "z"), (label("Ripristina", "Redo"), "redo:", "Z"),
                                    (label("Taglia", "Cut"), "cut:", "x"), (label("Copia", "Copy"), "copy:", "c"),
                                    (label("Incolla", "Paste"), "paste:", "v"), (label("Seleziona tutto", "Select All"), "selectAll:", "a")] {
            edit.addItem(withTitle: title, action: Selector(action), keyEquivalent: key)
        }
        let view = submenu(label("Vista", "View"))
        addCommand(view, label("Oggi", "Today"), "page:today", "1")
        addCommand(view, label("Statistiche", "Statistics"), "page:stats", "2")
        let windows = submenu(label("Finestra", "Window"))
        windows.addItem(withTitle: label("Riduci", "Minimize"), action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        windows.addItem(withTitle: "Zoom", action: #selector(NSWindow.performZoom(_:)), keyEquivalent: "")
        NSApp.windowsMenu = windows
        NSApp.mainMenu = bar
        if status != nil { return }
        status = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        status.button?.image = NSImage(systemSymbolName: "stopwatch", accessibilityDescription: "TimeLog")
        status.button?.imagePosition = .imageLeading
        status.button?.font = .monospacedDigitSystemFont(ofSize: 12, weight: .medium)
        status.button?.target = self
        status.button?.action = #selector(showWindow)
    }

    private func addCommand(_ menu: NSMenu, _ title: String, _ command: String, _ key: String = "") {
        let item = menu.addItem(withTitle: title, action: #selector(runCommand(_:)), keyEquivalent: key)
        item.target = self
        item.representedObject = command
    }

    @objc private func runCommand(_ sender: NSMenuItem) {
        guard ready, let action = sender.representedObject as? String else { return }
        if !action.hasPrefix("toggle:") { showWindow() }
        web.callAsyncJavaScript("return window.timeLogCommand(action)", arguments: ["action": action],
                                in: nil, in: .page) { result in
            if case .success(let ok) = result, ok as? Bool == true { return }
            self.showWindow()
            NSSound.beep()
        }
    }

    private func updateMenu(_ log: Log) {
        let preferred = log.language == "auto" ? systemLanguage : (log.language ?? "it")
        if preferred != language {
            language = preferred
            configureMenus()
        }
        window.appearance = NSAppearance(named: log.dark ? .darkAqua : .aqua)
        let menu = NSMenu()
        menu.addItem(withTitle: label("Apri TimeLog", "Open TimeLog"), action: #selector(showWindow), keyEquivalent: "").target = self
        let active = log.sessions.first { $0.end == nil }
        timerStart = nil
        status.button?.toolTip = "TimeLog"
        if let s = active, let sub = log.subjects.first(where: { $0.id == s.subject }) {
            timerStart = Date(timeIntervalSince1970: Double(s.start) / 1000)
            status.button?.toolTip = sub.name
            addCommand(menu, label("Pausa · ", "Pause · ") + sub.name, "toggle:\(s.subject)")
        }
        refreshClock()
        menu.addItem(.separator())
        for s in log.subjects where s.hidden != true && s.archived != true && s.id != active?.subject {
            addCommand(menu, label("Avvia · ", "Start · ") + s.name, "toggle:\(s.id)")
        }
        addCommand(menu, label("Nuova materia…", "New Subject…"), "new")
        menu.addItem(.separator())
        menu.addItem(withTitle: label("Esci da TimeLog", "Quit TimeLog"), action: #selector(NSApp.terminate(_:)), keyEquivalent: "")
        status.menu = menu
    }

    private func refreshClock() {
        guard let start = timerStart else {
            if status.button?.title != "" { status.button?.title = "" }
            return
        }
        let seconds = max(0, Int(-start.timeIntervalSinceNow))
        status.button?.title = String(format: " %02d:%02d:%02d", seconds/3600, seconds/60%60, seconds%60)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = navigationAction.request.url?.standardizedFileURL
        decisionHandler(url == index?.standardizedFileURL && navigationAction.targetFrame?.isMainFrame == true ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        ready = false
        if let index { webView.loadFileURL(index, allowingReadAccessTo: index.deletingLastPathComponent()) }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.standardizedFileURL == index?.standardizedFileURL,
              let data = message.body as? [String: Any], let action = data["action"] as? String else {
            replyHandler(nil, label("Richiesta non valida.", "Invalid request."))
            return
        }
        do {
            switch action {
            case "load":
                if store == nil { store = try Store.applicationStore() }
                guard let store else { throw StoreError(label("Database non disponibile.", "Database unavailable.")) }
                let state = try store.load()
                if state.revision > 0 { updateMenu(try JSONDecoder().decode(Log.self, from: Data(state.json.utf8))) }
                ready = true
                replyHandler(["revision": state.revision, "json": state.json, "systemLanguage": systemLanguage], nil)
            case "save":
                guard let store, let json = data["json"] as? String, let revision = data["revision"] as? Int else {
                    throw StoreError(label("Dati incompleti.", "Incomplete data."))
                }
                let log = try JSONDecoder().decode(Log.self, from: Data(json.utf8))
                let saved = try store.save(json, expecting: revision)
                updateMenu(log)
                replyHandler(saved, nil)
            case "csv", "backup":
                guard let text = data["text"] as? String else { throw StoreError(label("Contenuto mancante.", "Missing content.")) }
                let panel = NSSavePanel()
                let csv = action == "csv"
                panel.allowedContentTypes = csv ? [.commaSeparatedText] : [.json]
                let date = ISO8601DateFormatter()
                date.timeZone = .current
                date.formatOptions = [.withFullDate]
                panel.nameFieldStringValue = "TimeLog-" + (csv ? label("sessioni-", "sessions-") : "backup-") + date.string(from: Date()) + (csv ? ".csv" : ".json")
                panel.beginSheetModal(for: window) { response in
                    guard response == .OK, let url = panel.url else { replyHandler(false, nil); return }
                    do {
                        try text.write(to: url, atomically: true, encoding: .utf8)
                        replyHandler(true, nil)
                    } catch { replyHandler(nil, error.localizedDescription) }
                }
            case "import":
                let panel = NSOpenPanel()
                panel.allowedContentTypes = [.json]
                panel.beginSheetModal(for: window) { response in
                    guard response == .OK, let url = panel.url else { replyHandler(nil, nil); return }
                    do { replyHandler(try String(contentsOf: url, encoding: .utf8), nil) }
                    catch { replyHandler(nil, error.localizedDescription) }
                }
            default: throw StoreError(label("Comando sconosciuto.", "Unknown command."))
            }
        } catch let error as StoreError {
            replyHandler(nil, language == "en" ? (error.english ?? error.message) : error.message)
        } catch { replyHandler(nil, error.localizedDescription) }
    }
}

MainActor.assumeIsolated {
    let app = NSApplication.shared
    let delegate = AppDelegate()
    app.setActivationPolicy(.regular)
    app.delegate = delegate
    withExtendedLifetime(delegate) { app.run() }
}
