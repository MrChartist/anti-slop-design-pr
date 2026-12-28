import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

@main struct PartsWidgets: WidgetBundle {
    var body: some Widget { TideWidget(); BusLiveActivity(); HallLightControl(); TeaControl() }
}

nonisolated struct TideMoment: TimelineEntry { let date: Date }

/// One entry every quarter of an hour for a day: the sea can be worked out ahead, so the widget never has to be woken.
nonisolated struct TideTimes: TimelineProvider {
    func placeholder(in context: Context) -> TideMoment { TideMoment(date: .now) }
    func getSnapshot(in context: Context, completion: @escaping (TideMoment) -> Void) { completion(TideMoment(date: .now)) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<TideMoment>) -> Void) { completion(Timeline(entries: (0..<96).map { TideMoment(date: .now + Double($0) * 900) }, policy: .atEnd)) }
}

struct TideWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "tide", provider: TideTimes()) { TideFace(now: $0.date) }
            .configurationDisplayName("The tide").description("When the sea turns, and how high it stands now.")
            .supportedFamilies([.systemSmall, .systemMedium, .systemLarge, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

struct TideFace: View {
    let now: Date
    @Environment(\.widgetFamily) private var family
    var body: some View {
        Group {
            switch family {
            case .systemMedium: TideMedium(now: now)
            case .systemLarge: TideLarge(now: now)
            case .accessoryCircular: TideRound(now: now)
            case .accessoryRectangular: TideWide(now: now)
            case .accessoryInline: TideWord(now: now)
            default: TideSmall(now: now)
            }
        }
        .containerBackground(for: .widget) { TideGround(now: now) }
    }
}

struct BusLiveActivity: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: BusRide.self) { ride in
            BusBanner(line: ride.attributes.line, stop: ride.attributes.stop, state: ride.state).activityBackgroundTint(Color(red: 0.07, green: 0.09, blue: 0.16)).activitySystemActionForegroundColor(.white)
        } dynamicIsland: { ride in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) { BusSign(line: ride.attributes.line).padding(.leading, 4) }
                DynamicIslandExpandedRegion(.trailing) { if !ride.state.here { Text(timerInterval: Date.now...max(.now, ride.state.comes), countsDown: true).font(.title2.bold()).monospacedDigit().multilineTextAlignment(.trailing).frame(maxWidth: 80) } }
                DynamicIslandExpandedRegion(.bottom) { VStack(alignment: .leading, spacing: 10) { Text(ride.state.here ? "It is here. Get on at the front." : ride.state.late > 0 ? "\(ride.state.late) minutes late at \(ride.attributes.stop)" : "On time at \(ride.attributes.stop)").font(.headline); if !ride.state.here { BusRoad(state: ride.state) } }.frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 4) }
            } compactLeading: { BusSign(line: ride.attributes.line) } compactTrailing: {
                if ride.state.here { Text("here").font(.headline) } else { Text(timerInterval: Date.now...max(.now, ride.state.comes), countsDown: true).monospacedDigit().multilineTextAlignment(.trailing).frame(maxWidth: 46) }
            } minimal: { Image(systemName: "bus.fill").foregroundStyle(Color(red: 0.98, green: 0.86, blue: 0.30)) }
        }
    }
}

nonisolated struct HallLight: ControlValueProvider {
    var previewValue: Bool { false }
    func currentValue() async throws -> Bool { UserDefaults.standard.bool(forKey: "hall") }
}

struct HallLightControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "hall", provider: HallLight()) { on in ControlWidgetToggle("Hall light", isOn: on, action: SetHallLight()) { Label($0 ? "On" : "Off", systemImage: $0 ? "lamp.ceiling.fill" : "lamp.ceiling") }.tint(.yellow) }.displayName("Hall light").description("Switches the light in the hall.")
    }
}

struct TeaControl: ControlWidget {
    var body: some ControlWidgetConfiguration { StaticControlConfiguration(kind: "tea") { ControlWidgetButton(action: StartTea()) { Label("Tea, four minutes", systemImage: "cup.and.saucer.fill") } }.displayName("Tea").description("Counts four minutes.") }
}
