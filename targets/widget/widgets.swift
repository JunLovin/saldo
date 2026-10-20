import SwiftUI
import WidgetKit

struct SaldoEntry: TimelineEntry {
    let date: Date
    let balanceMin: Int
    let productiveMin: Int
    let streakLabel: String?
    let streakDays: Int
    let running: Bool

    static let empty = SaldoEntry(date: .now, balanceMin: 0, productiveMin: 0, streakLabel: nil, streakDays: 0, running: false)
    static let preview = SaldoEntry(date: .now, balanceMin: 80, productiveMin: 160, streakLabel: "Lectura", streakDays: 6, running: false)

    init(date: Date, balanceMin: Int, productiveMin: Int, streakLabel: String?, streakDays: Int, running: Bool) {
        self.date = date
        self.balanceMin = balanceMin
        self.productiveMin = productiveMin
        self.streakLabel = streakLabel
        self.streakDays = streakDays
        self.running = running
    }

    init(snapshot: Snapshot, at date: Date) {
        let nowMs = date.timeIntervalSince1970 * 1000
        let expired = nowMs >= snapshot.validUntil
        let running = snapshot.freeTimeRunning && !expired
        let spentSinceSnapshot = running ? max(0, nowMs - snapshot.asOf) : 0
        let balanceMs = expired ? 0 : snapshot.balanceMs - spentSinceSnapshot
        self.init(
            date: date,
            balanceMin: Int((balanceMs / 60_000).rounded(.down)),
            productiveMin: expired ? 0 : snapshot.productiveMin,
            streakLabel: snapshot.streakLabel,
            streakDays: snapshot.streakDays,
            running: running
        )
    }
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SaldoEntry {
        .preview
    }

    func getSnapshot(in context: Context, completion: @escaping (SaldoEntry) -> Void) {
        if context.isPreview {
            completion(.preview)
            return
        }
        completion(Snapshot.load().map { SaldoEntry(snapshot: $0, at: .now) } ?? .empty)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SaldoEntry>) -> Void) {
        guard let snapshot = Snapshot.load() else {
            completion(Timeline(entries: [.empty], policy: .never))
            return
        }
        let now = Date.now
        let dayEnd = snapshot.validUntilDate
        if snapshot.freeTimeRunning && dayEnd > now {
            let entries = (0..<60).map { SaldoEntry(snapshot: snapshot, at: now.addingTimeInterval(Double($0) * 60)) }
            completion(Timeline(entries: entries, policy: .atEnd))
        } else if dayEnd > now {
            let entries = [SaldoEntry(snapshot: snapshot, at: now), SaldoEntry(snapshot: snapshot, at: dayEnd)]
            completion(Timeline(entries: entries, policy: .never))
        } else {
            completion(Timeline(entries: [SaldoEntry(snapshot: snapshot, at: now)], policy: .never))
        }
    }
}

func formatMinutes(_ minutes: Int) -> String {
    let sign = minutes < 0 ? "−" : ""
    let hours = abs(minutes) / 60
    let rest = abs(minutes) % 60
    if hours == 0 { return "\(sign)\(rest) min" }
    return rest == 0 ? "\(sign)\(hours) h" : "\(sign)\(hours) h \(rest) min"
}

struct SaldoWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: SaldoEntry

    var body: some View {
        if family == .systemMedium {
            HStack(alignment: .top) {
                balance
                Spacer()
                VStack(alignment: .trailing, spacing: 10) {
                    stat(title: "Productivo hoy", value: formatMinutes(entry.productiveMin))
                    stat(title: "Racha", value: streakText)
                }
            }
        } else {
            VStack(alignment: .leading) {
                balance
                Spacer()
                Label(streakText, systemImage: "flame.fill")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
        }
    }

    private var balance: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(entry.running && entry.balanceMin >= 0 ? "Te queda" : "Saldo de hoy")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text(formatMinutes(entry.balanceMin))
                .font(.system(size: 30, weight: .bold, design: .rounded))
                .monospacedDigit()
                .minimumScaleFactor(0.5)
                .lineLimit(1)
                .foregroundStyle(entry.balanceMin < 0 ? Color("negative") : Color.primary)
        }
    }

    private var streakText: String {
        guard let label = entry.streakLabel, entry.streakDays > 0 else { return "Sin racha" }
        return "\(entry.streakDays) d · \(label)"
    }

    private func stat(title: String, value: String) -> some View {
        VStack(alignment: .trailing, spacing: 2) {
            Text(title).font(.caption).foregroundStyle(.secondary)
            Text(value).font(.headline).monospacedDigit()
        }
    }
}

struct SaldoWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "SaldoWidget", provider: Provider()) { entry in
            SaldoWidgetView(entry: entry)
                .containerBackground(Color("background"), for: .widget)
                .widgetURL(URL(string: "saldo://"))
        }
        .configurationDisplayName("Saldo")
        .description("Tu saldo de tiempo libre, minutos productivos y racha.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

#Preview(as: .systemSmall) {
    SaldoWidget()
} timeline: {
    SaldoEntry.preview
}
