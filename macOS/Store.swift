import Foundation
import SQLite3

struct StoreError: LocalizedError {
    let message: String
    let english: String?
    init(_ message: String, english: String? = nil) {
        self.message = message
        self.english = english
    }
    var errorDescription: String? { message }
}

// A revision covers the entire study log, so switching timers is a single transaction.
// Keep the two previous versions for recovery and reject stale writes.
final class Store {
    private let db: OpaquePointer
    static func applicationStore() throws -> Store {
        let support = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask,
                                                  appropriateFor: nil, create: true)
        let dir = support.appendingPathComponent("TimeLog", isDirectory: true)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return try Store(url: dir.appendingPathComponent("TimeLog.sqlite"))
    }

    init(url: URL) throws {
        var handle: OpaquePointer?
        guard sqlite3_open_v2(url.path, &handle, SQLITE_OPEN_CREATE | SQLITE_OPEN_READWRITE, nil) == SQLITE_OK,
              let connection = handle else {
            sqlite3_close(handle)
            throw StoreError("Impossibile aprire il database di TimeLog.", english: "Could not open the TimeLog database.")
        }
        db = connection
        sqlite3_busy_timeout(db, 2000)
        try execute("""
            PRAGMA synchronous=FULL;
            CREATE TABLE IF NOT EXISTS snapshots (
              revision INTEGER PRIMARY KEY,
              payload TEXT NOT NULL CHECK(json_valid(payload)),
              saved_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """)
    }

    deinit { sqlite3_close(db) }

    private func check(_ code: Int32) throws {
        guard code == SQLITE_OK else { throw StoreError(String(cString: sqlite3_errmsg(db))) }
    }

    private func execute(_ sql: String) throws {
        try check(sqlite3_exec(db, sql, nil, nil, nil))
    }

    func load() throws -> (revision: Int, json: String) {
        var statement: OpaquePointer?
        try check(sqlite3_prepare_v2(db, "SELECT revision, payload FROM snapshots ORDER BY revision DESC LIMIT 1", -1, &statement, nil))
        defer { sqlite3_finalize(statement) }
        switch sqlite3_step(statement) {
        case SQLITE_DONE: return (0, "")
        case SQLITE_ROW:
            guard let text = sqlite3_column_text(statement, 1) else { throw StoreError("Dati illeggibili.", english: "Unreadable data.") }
            return (Int(sqlite3_column_int64(statement, 0)), String(cString: text))
        default: throw StoreError(String(cString: sqlite3_errmsg(db)))
        }
    }

    func save(_ json: String, expecting revision: Int) throws -> Int {
        try execute("BEGIN IMMEDIATE")
        do {
            guard try load().revision == revision else {
                throw StoreError("I dati sono cambiati in un’altra finestra. Riapri TimeLog.", english: "The data changed in another window. Reopen TimeLog.")
            }
            var statement: OpaquePointer?
            try check(sqlite3_prepare_v2(db, "INSERT INTO snapshots (payload) VALUES (?)", -1, &statement, nil))
            defer { sqlite3_finalize(statement) }
            try check(sqlite3_bind_text(statement, 1, json, -1, unsafeBitCast(-1, to: sqlite3_destructor_type.self)))
            guard sqlite3_step(statement) == SQLITE_DONE else {
                throw StoreError(String(cString: sqlite3_errmsg(db)))
            }
            let saved = Int(sqlite3_last_insert_rowid(db))
            try execute("DELETE FROM snapshots WHERE revision < \(saved - 2)")
            try execute("COMMIT")
            return saved
        } catch {
            try? execute("ROLLBACK")
            throw error
        }
    }
}
