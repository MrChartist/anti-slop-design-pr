import SwiftUI

struct NextView: View {
    @Environment(Night.self) private var night
    @AppStorage("walk") private var walk = 3
    @State private var settings = Launch.screen == "settings"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 52.0

    var body: some View {
        NavigationStack {
            TimelineView(.periodic(from: .now, by: 5)) { moment in
                let now = Launch.now ?? moment.date, all = night.departures(now), next = all.first { !$0.cancelled && $0.minutes(now) >= Double(walk) - 1 } ?? all.first { !$0.cancelled }
                List {
                    if let next {
                        Section { head(next, all.first(where: \.cancelled), now).listRowInsets(EdgeInsets()).listRowBackground(Color.street) }.listSectionMargins(.horizontal, 0)
                    }
                    Section("After that") {
                        ForEach(all.filter { $0 != next }.prefix(8)) { d in row(d, now) }
                    }
                }
                .contentMargins(.top, 0, for: .scrollContent).ignoresSafeArea(edges: .top)
            }
            .toolbar {
                ToolbarItem(placement: .principal) { Text("Mill Street").font(.headline).foregroundStyle(.white) }
                ToolbarItem(placement: .topBarTrailing) { Button("Settings", systemImage: "gearshape") { settings = true }.tint(.white) }
            }
            .toolbarTitleDisplayMode(.inline)
            .sheet(isPresented: $settings) { SettingsView() }
        }
    }

    private func head(_ d: Departure, _ gone: Departure?, _ now: Date) -> some View {
        let minutes = d.minutes(now), leave = minutes - Double(walk)
        return VStack(alignment: .leading, spacing: 0) {
            Street(line: d.line, minutes: minutes).frame(height: 410)
            VStack(alignment: .leading, spacing: 8) {
                if let gone { Text("The \(gone.planned.formatted(date: .omitted, time: .shortened)) \(gone.line.id) is cancelled.").font(.headline).foregroundStyle(Color(red: 1, green: 0.72, blue: 0.62)) }
                Text(leave < 0.5 ? "Go now for\nthe \(d.line.id)" : "\(d.line.id) in\n\(Int(minutes)) minutes").font(.system(size: big, weight: .heavy).width(.condensed)).tracking(-0.5).tightLines(0.13).contentTransition(.numericText()).fixedSize(horizontal: false, vertical: true)
                Text(leave < 0.5 ? "It leaves at \(d.time.formatted(date: .omitted, time: .shortened)). You need \(walk) minutes to the stop." : "Leave in \(Int(leave)) \(Int(leave) == 1 ? "minute" : "minutes"). It is \(walk) to the stop.").font(.title3.weight(.medium)).monospacedDigit().fixedSize(horizontal: false, vertical: true)
                Menu {
                    Section("Where do you get off?") { ForEach(d.line.stops.dropFirst(), id: \.self) { stop in Button(stop) { night.board(d.line, to: stop) } } }
                } label: { Text("I am on it").font(.headline).frame(maxWidth: .infinity) }
                    .buttonStyle(.glassProminent).tint(Color(red: 0.98, green: 0.82, blue: 0.42)).foregroundStyle(Color.street).controlSize(.large).padding(.top, 10)
            }
            .foregroundStyle(.white).padding(.horizontal, 20).padding(.top, -34).padding(.bottom, 22)
        }
        .environment(\.colorScheme, .dark)
    }

    /// The nearer the bus, the larger its row.
    private func row(_ d: Departure, _ now: Date) -> some View {
        let minutes = d.minutes(now), near = minutes < 12
        return HStack(alignment: .firstTextBaseline, spacing: 12) {
            Text(d.line.id).font(.headline.width(.condensed)).foregroundStyle(d.line.ink).frame(minWidth: 26).padding(.horizontal, 7).padding(.vertical, 3).background(d.line.colour, in: .rect(cornerRadius: 6)).opacity(d.cancelled ? 0.45 : 1)
            VStack(alignment: .leading, spacing: 2) {
                Text(d.line.to).font(near && !d.cancelled ? .title3.weight(.semibold) : .body).strikethrough(d.cancelled)
                if d.cancelled { Text("Cancelled, no driver").font(.subheadline).foregroundStyle(.red) } else if d.late > 0 { Text("\(d.late) minutes late").font(.subheadline).foregroundStyle(.secondary) }
            }
            Spacer()
            if !d.cancelled { Text(minutes < 30 ? "\(Int(minutes)) min" : d.time.formatted(date: .omitted, time: .shortened)).font(near ? .title2.weight(.bold) : .body).monospacedDigit() }
        }
        .padding(.vertical, near ? 6 : 1).accessibilityElement(children: .combine)
    }
}

struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(Night.self) private var night
    @AppStorage("walk") private var walk = 3

    var body: some View {
        @Bindable var night = night
        NavigationStack {
            Form {
                Section { Stepper(value: $walk, in: 1...20) { LabeledContent("Walk to the stop", value: "\(walk) min") } } footer: { Text("A bus you can no longer reach is not offered first.") }
                Section { Toggle("Wake me one stop before", isOn: $night.wake) } footer: { Text("Sounds even when the phone is locked, if notifications are allowed.") }
                Section { Toggle("Show a bad night", isOn: $night.trouble) } header: { Text("Sample timetable") } footer: { Text("Mill Street and its buses are made up. Connect a real timetable before anybody stands in the rain for one.") }
            }
            .navigationTitle("Settings").toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } } }
        }
    }
}
