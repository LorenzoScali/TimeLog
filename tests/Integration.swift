import Foundation
import JavaScriptCore

// Execute the shipped JS in Apple's JS engine. Only the UI and WK message transport
// are substituted. Data on disk comes from the same Swift Store as the application.
@main
struct Integration {
    static func main() throws {
        let app = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
        guard let ui = Bundle(url: app)?.url(forResource: "index", withExtension: "html", subdirectory: "ui")?.deletingLastPathComponent()
        else { fatalError("Missing embedded UI") }
        let database = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: database) }

        func run(_ commands: String) throws {
            let store = try Store(url: database)
            let js = JSContext()!
            js.exceptionHandler = { _, value in fatalError(value?.toString() ?? "JS error") }
            let post: @convention(block) (NSDictionary) -> Any = { message in
                switch message["action"] as? String {
                case "load":
                    let result = try! store.load()
                    return ["revision":result.revision, "json":result.json] as [String:Any]
                case "save":
                    return try! store.save(message["json"] as! String, expecting: message["revision"] as! Int)
                default: fatalError("Unexpected action")
                }
            }
            js.setObject(post, forKeyedSubscript: "post" as NSString)
            js.evaluateScript("""
                const element = {innerHTML:'',addEventListener(){},classList:{toggle(){}},
                  querySelector(){return this},showModal(){this.open=true},close(){this.open=false}};
                class FormData { constructor(fields){return new Map(Object.entries(fields))} }
                function submit(fields){element.onsubmit({preventDefault(){},target:fields})}
                Date.now = () => +new Date(2026,2,28,15,0,0,345);
                const document = {documentElement:{hasAttribute(){return true},classList:element.classList},
                  querySelector:q=>q==='#elapsed'?null:element,querySelectorAll:()=>[],addEventListener(){}};
                const window={webkit:{messageHandlers:{timeLog:{postMessage:m=>Promise.resolve(post(m))}}}};
                function setInterval(){}
                """)
            for file in ["i18n.js","storage.js","app.js"] {
                let url = ui.appendingPathComponent(file)
                js.evaluateScript(try String(contentsOf: url, encoding: .utf8), withSourceURL: url)
            }
            js.evaluateScript(commands)
            let error = js.evaluateScript("String(element.textContent)")!.toString()!
            precondition(!error.contains("Impossibile") && !error.contains("non riuscito"), error)
        }
        try run("""
            window.timeLogCommand('toggle:0');
            window.timeLogCommand('goal');
            submit({hours:'1',minutes:'30'});
            window.timeLogCommand('session:1');
            submit({subject:'0',start:'2026-03-28T15:00:00',end:'',notes:'Capitolo 3\\nEsercizi 📝'});
            """)
        do {
            let state = try Store(url: database).load()
            precondition(state.revision == 4 && state.json.contains(#""end":null"#), "Active session missing")
        }
        try run("""
            if(db.goals[iso(selected)]!==90 || running().notes!=='Capitolo 3\\nEsercizi 📝')
                throw Error('Missing daily goal or notes after restart');
            Date.now = () => +new Date(2026,2,28,15,45,0,345);
            window.timeLogCommand('toggle:0');
            if(element.value!==45*60000)throw Error('Incorrect goal progress');
            """)
        let state = try Store(url: database).load()
        precondition(state.revision == 5 && !state.json.contains(#""end":null"#), "Failed to pause after restart")
        print("JavaScriptCore + SQLite OK: bundle, first launch, start, goals, notes, reopen and pause")
    }
}
