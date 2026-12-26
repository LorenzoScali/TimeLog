import Foundation

@main
struct StoreTests {
    static func main() throws {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        defer { try? FileManager.default.removeItem(at: url) }
        let active = #"{"subjects":[{"name":"Reti 🖥️"}],"sessions":[{"start":120000,"end":null}]}"#
        let finished = active.replacingOccurrences(of: "null", with: "180000")
        do {
            let store = try Store(url: url)
            let blank = try store.load()
            precondition(blank.revision == 0 && blank.json.isEmpty)
            let revision = try store.save(active, expecting: 0)
            precondition(revision == 1)
        }
        let reader = try Store(url: url)
        let reopened = try reader.load()
        precondition(reopened == (1, active))
        let writer = try Store(url: url)
        _ = try writer.save(finished, expecting: 1)
        do {
            _ = try reader.save(active, expecting: 1)
            fatalError("Stale write accepted")
        } catch is StoreError {}
        do {
            _ = try reader.save("invalid JSON", expecting: 2)
            fatalError("Invalid snapshot accepted")
        } catch is StoreError {}
        let afterRollback = try reader.load()
        precondition(afterRollback == (2, finished))
        for i in 2..<10 { _ = try writer.save(active, expecting: i) }
        let latest = try reader.load()
        precondition(latest == (10, active))
        print("SQLite OK: reopen, Unicode, active timer, stale writer, rollback, revisions")
    }
}
