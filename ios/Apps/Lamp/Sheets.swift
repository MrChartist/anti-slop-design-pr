import SwiftUI

struct RoomView: View {
    let room: Room
    @Environment(Home.self) private var home
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        @Bindable var home = home
        NavigationStack {
            Form {
                ForEach($home.lamps) { $lamp in
                    if lamp.room == room.id {
                        Section {
                            Toggle(isOn: $lamp.on.animation()) { Text(lamp.name).font(.headline) }.disabled(lamp.lost)
                            if lamp.lost { Text("It does not answer. Is it switched off at the wall?") } else if lamp.on {
                                Slider(value: $lamp.power, in: 0.05...1) { Text("Brightness of \(lamp.name)") } minimumValueLabel: { Image(systemName: "sun.min") } maximumValueLabel: { Image(systemName: "sun.max") }
                                Slider(value: $lamp.cool, in: 0...1) { Text("Warmth of \(lamp.name)") } minimumValueLabel: { Text("Candle") } maximumValueLabel: { Text("Noon") }.tint(Color(red: lamp.tone[0], green: lamp.tone[1], blue: lamp.tone[2]))
                            }
                        }
                    }
                }
            }
            .navigationTitle(room.name).toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } } }
        }
        .presentationDetents([.fraction(0.45), .large]).presentationBackgroundInteraction(.enabled(upThrough: .fraction(0.45)))
    }
}

struct PeopleView: View {
    @Environment(Home.self) private var home
    @Environment(\.dismiss) private var dismiss
    @AppStorage("pretend") private var pretend = true

    var body: some View {
        @Bindable var home = home
        NavigationStack {
            Form {
                Section { ForEach(home.people) { p in LabeledContent(p.id, value: home.away ? "out" : p.says) } } footer: { Text("Sample people. A real house asks each of them first.") }
                Section { Toggle("Everybody is out", isOn: Binding(get: { home.away }, set: { on in if on { home.scene(.off) }; home.away = on })); Toggle("Look lived in", isOn: $pretend).disabled(!home.away) } footer: { Text("Between dusk and eleven, one lamp at a time comes on, never twice at the same minute.") }
            }
            .navigationTitle("Who is home").toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } } }
        }
        .presentationDetents([.medium, .large])
    }
}

/// A new lamp is put where it stands: in the plan, with a finger.
struct AddView: View {
    @Environment(Home.self) private var home
    @Environment(\.dismiss) private var dismiss
    @State private var new = Lamp(id: UUID().uuidString, name: "New lamp", room: "bedroom", x: 4.3, y: 11.2, reach: 4.4, on: true, power: 0.9, cool: 0.2)

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 14) {
                Text("Where does it stand?").font(.title.bold()).padding(.horizontal, 20)
                GeometryReader { space in
                    let wide = min(space.size.width, space.size.height * House.size.width / House.size.height), k = wide / House.size.width
                    Plan(lamps: [new], picked: new.room).frame(width: wide).contentShape(.rect)
                        .gesture(DragGesture(minimumDistance: 0).onChanged { move in
                            let p = CGPoint(x: min(9.7, max(0.3, move.location.x / k)), y: min(12.7, max(0.3, move.location.y / k))); new.x = p.x; new.y = p.y
                            if let room = House.rooms.first(where: { $0.box.contains(p) }) { new.room = room.id }
                        })
                        .frame(maxWidth: .infinity)
                }
                .padding(.horizontal, 24).sensoryFeedback(.selection, trigger: new.room)
                TextField("Name", text: $new.name).textFieldStyle(.plain).font(.title3).submitLabel(.done).padding(.horizontal, 18).padding(.vertical, 13).background(.primary.opacity(0.07), in: .rect(cornerRadius: 16, style: .continuous)).padding(.horizontal, 20)
                Button { home.lamps.append(new); dismiss() } label: { Text("Put it in the \(House.rooms.first { $0.id == new.room }?.name.lowercased() ?? "house")").frame(maxWidth: .infinity) }.mainButton().controlSize(.large).padding(.horizontal, 20).disabled(new.name.trimmingCharacters(in: .whitespaces).isEmpty)
            }
            .padding(.bottom, 10)
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } } }
        }
    }
}
