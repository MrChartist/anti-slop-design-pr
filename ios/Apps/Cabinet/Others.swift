import SwiftUI

/// What you kept, standing together in the order you found it.
struct ShelfView: View {
    @Environment(Shelf.self) private var shelf

    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(shelf.things, id: \.self) { id in
                        let thing = Thing.named(id)
                        NavigationLink(value: thing) {
                            VStack(alignment: .leading, spacing: 0) {
                                Standing(thing: thing, tall: 170).frame(maxWidth: .infinity, alignment: .center).frame(height: 188, alignment: .bottom)
                                HStack { Text(thing.name).font(.headline); Spacer(); Text(thing.when).font(.subheadline).foregroundStyle(.secondary) }.padding(.horizontal, 24).padding(.vertical, 14)
                                    .background { LinearGradient(colors: [.wallEdge, .wall], startPoint: .top, endPoint: .bottom) }
                            }
                        }
                        .buttonStyle(.plain).contextMenu { Button("Take off my shelf", systemImage: "bookmark.slash", role: .destructive) { withAnimation { shelf.toggle(thing) } } }
                        .accessibilityElement(children: .combine)
                    }
                }
                .padding(.top, 10)
            }
            .background(Color.wall)
            .overlay { if shelf.things.isEmpty { ContentUnavailableView("Your shelf is bare", systemImage: "books.vertical", description: Text("Light a thing you like and press the bookmark.")) } }
            .navigationTitle("My shelf").navigationDestination(for: Thing.self) { ThingView(thing: $0) }
        }
    }
}

struct VisitView: View {
    @State private var day = Calendar.current.date(byAdding: .day, value: 5, to: currentTime().startOfToday)!
    @State private var hour = 14
    @State private var adults = 2
    @State private var children = 0
    @State private var done = false

    var body: some View {
        NavigationStack {
            Form {
                Section { DatePicker("Day", selection: $day, in: currentTime()..., displayedComponents: .date).datePickerStyle(.graphical) }
                Section { Picker("Come at", selection: $hour) { ForEach(10..<18) { h in Text(currentTime().startOfToday.addingTimeInterval(Double(h) * 3600).formatted(date: .omitted, time: .shortened)).tag(h) } } } footer: { Text(hour < 12 ? "The quietest hours." : hour < 15 ? "The busiest hours." : "The light is best now.") }
                Section { Stepper("Adults: \(adults)", value: $adults, in: 0...8); Stepper("Under 18: \(children), free", value: $children, in: 0...8) }
                Section { Button { done = true } label: { Text(adults == 0 ? "Ask for free tickets" : "Tickets for \((Double(adults) * 9).formatted(.currency(code: "EUR")))").frame(maxWidth: .infinity) }.disabled(adults + children == 0) } footer: { Text("A sample. There is no such museum, and no money moves.") }
            }
            .scrollContentBackground(.hidden).background(Color.wall)
            .navigationTitle("Visit")
            .alert("See you \(day.formatted(.dateTime.weekday(.wide).day().month(.wide)))", isPresented: $done) { Button("Good") {} } message: { Text("This is where the tickets would go into Wallet.") }
        }
    }
}

struct SearchView: View {
    @State private var text = Launch.screen == "search" ? "si" : ""
    private var found: [Thing] { Thing.all.filter { t in [t.name, t.by, t.of, t.when, t.room].contains { $0.localizedStandardContains(text) } } }

    var body: some View {
        NavigationStack {
            List(text.isEmpty ? Thing.all : found) { thing in
                NavigationLink(value: thing) {
                    HStack(spacing: 16) {
                        Photo("\(thing.id).webp").aspectRatio(thing.shape, contentMode: .fit).frame(width: 64, height: 64)
                        VStack(alignment: .leading, spacing: 2) { Text(thing.name).font(.headline); Text(thing.of).font(.subheadline).foregroundStyle(.secondary) }
                    }
                    .padding(.vertical, 4).accessibilityElement(children: .combine)
                }
            }
            .scrollContentBackground(.hidden).background(Color.wall)
            .overlay { if !text.isEmpty, found.isEmpty { ContentUnavailableView.search(text: text) } }
            .navigationTitle("Search").navigationDestination(for: Thing.self) { ThingView(thing: $0) }
            .searchable(text: $text, prompt: "Silk, gold, Naples, 1669")
        }
    }
}

nonisolated extension Date { var startOfToday: Date { Calendar.current.startOfDay(for: self) } }
