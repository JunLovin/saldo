import Foundation

struct Snapshot: Codable {
    static let appGroup = "group.com.junlovin.saldo"
    static let key = "snapshot"

    let balanceMs: Double
    let freeTimeRunning: Bool
    let productiveMin: Int
    let streakLabel: String?
    let streakDays: Int
    let asOf: Double
    let validUntil: Double

    static func load() -> Snapshot? {
        guard
            let json = UserDefaults(suiteName: appGroup)?.string(forKey: key),
            let data = json.data(using: .utf8)
        else { return nil }
        return try? JSONDecoder().decode(Snapshot.self, from: data)
    }

    var validUntilDate: Date { Date(timeIntervalSince1970: validUntil / 1000) }
}
