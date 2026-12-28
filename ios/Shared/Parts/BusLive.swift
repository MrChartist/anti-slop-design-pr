#if os(iOS)
import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

/// A bus on its way, on the Lock Screen and in the Dynamic Island.
nonisolated struct BusRide: ActivityAttributes {
    struct ContentState: Codable, Hashable { var left: Date; var comes: Date; var late: Int; var here: Bool }
    let line: String, stop: String
}

/// The road from the last stop to yours. The system moves the bus along by itself, so it stays right without the app.
struct BusRoad: View {
    let state: BusRide.ContentState
    var body: some View {
        ProgressView(timerInterval: state.left...max(state.comes, state.left + 1), countsDown: false) { EmptyView() } currentValueLabel: { EmptyView() }.progressViewStyle(.linear).tint(state.late > 0 && !state.here ? Color(red: 1, green: 0.62, blue: 0.24) : Color(red: 0.98, green: 0.86, blue: 0.30)).scaleEffect(y: 1.6).accessibilityHidden(true)
    }
}

/// The Lock Screen shape: one line that matters, the road, one line of what to do.
struct BusBanner: View {
    let line: String, stop: String
    let state: BusRide.ContentState
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline, spacing: 12) {
                BusSign(line: line)
                Text(state.here ? "It is here" : "at \(stop)").font(.title3.weight(.semibold)).lineLimit(1)
                Spacer(minLength: 8)
                if !state.here { Text(timerInterval: Date.now...max(.now, state.comes), countsDown: true).font(.system(.title, weight: .bold)).fontWidth(.condensed).monospacedDigit().multilineTextAlignment(.trailing).frame(maxWidth: 92, alignment: .trailing) }
            }
            if !state.here { BusRoad(state: state) }
            Text(state.here ? "Get on at the front. The next one goes in twenty minutes." : state.late > 0 ? "\(state.late) minutes late. You can stay inside a little longer." : "On time. Leave when four minutes are left.").font(.subheadline).foregroundStyle(.white.opacity(0.82)).fixedSize(horizontal: false, vertical: true)
        }
        .foregroundStyle(.white).padding(18)
    }
}

/// The line number as it stands on the front of the bus.
struct BusSign: View {
    let line: String
    var body: some View { Text(line).font(.system(.headline, weight: .heavy)).fontWidth(.condensed).foregroundStyle(.black).padding(.horizontal, 7).padding(.vertical, 2).background(Color(red: 0.98, green: 0.86, blue: 0.30), in: .rect(cornerRadius: 5)).accessibilityLabel("Line \(line)") }
}

/// Switches the hall light from Control Centre, the Lock Screen or the Action button.
nonisolated struct SetHallLight: SetValueIntent {
    static let title: LocalizedStringResource = "Hall light"
    @Parameter(title: "On") var value: Bool
    init() {}
    func perform() async throws -> some IntentResult { UserDefaults.standard.set(value, forKey: "hall"); return .result() }
}

/// Starts the tea without opening anything.
nonisolated struct StartTea: AppIntent {
    static let title: LocalizedStringResource = "Start the tea"
    static let description = IntentDescription("Counts four minutes and tells you when the tea is ready.")
    init() {}
    func perform() async throws -> some IntentResult & ProvidesDialog { UserDefaults.standard.set(Date.now.addingTimeInterval(240), forKey: "tea"); return .result(dialog: "Four minutes from now.") }
}
#endif
