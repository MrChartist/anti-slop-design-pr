import SwiftUI

@main struct EvenApp: App {
    @State private var book = Book()
    var body: some Scene { WindowGroup { HomeView().environment(book).tint(.primary) } }
}

struct HomeView: View {
    @Environment(Book.self) private var book
    @State private var path: [Goal] = ["friend": .friend("Sam"), "owe": .friend("Leo"), "trip": .trip("Lisbon")][Launch.screen ?? ""].map { [$0] } ?? []
    @State private var add = Launch.screen == "add" || Launch.screen == "receipt"
    @ScaledMetric(relativeTo: .largeTitle) private var big = 40.0
    enum Goal: Hashable { case friend(String), trip(String) }

    var body: some View {
        NavigationStack(path: $path) {
            Group { if book.paid.isEmpty { start } else { list } }
                .navigationDestination(for: Goal.self) { switch $0 { case .friend(let f): FriendView(friend: Book.all.first { $0.id == f } ?? Book.all[0]); case .trip(let t): TripView(trip: t) } }
                .sheet(isPresented: $add) { AddView() }
        }
    }

    private var list: some View {
        let open = Book.all.filter { book.owes($0.id) != 0 }.sorted { abs(book.owes($0.id)) > abs(book.owes($1.id)) }, even = Book.all.filter { book.owes($0.id) == 0 }, trips = Set(book.paid.compactMap(\.trip)).sorted()
        return List {
            Section {
                VStack(alignment: .leading, spacing: 4) {
                    Beam(lean: Beam.lean(book.total), left: open.isEmpty ? Book.all : open).frame(height: 190).animation(.spring(duration: 0.9, bounce: 0.35), value: book.total)
                    Text(book.total == 0 && open.isEmpty ? "All even" : book.total >= 0 ? "You are owed \(money(book.total))" : "You owe \(money(book.total))").font(.system(size: big, weight: .bold)).tracking(-0.8).contentTransition(.numericText()).fixedSize(horizontal: false, vertical: true)
                }
                .listRowBackground(Color.clear).listRowSeparator(.hidden).listRowInsets(EdgeInsets(top: 0, leading: 4, bottom: 6, trailing: 4)).accessibilityElement(children: .combine)
            }
            Section {
                ForEach(open) { f in
                    NavigationLink(value: Goal.friend(f.id)) { sentence(f) }
                        .swipeActions { Button("Even") { withAnimation { book.settle(f.id) } }.tint(.green) }
                }
            }
            if !trips.isEmpty { Section("Trips") { ForEach(trips, id: \.self) { t in NavigationLink(value: Goal.trip(t)) { LabeledContent(t, value: money(book.paid.filter { $0.trip == t }.reduce(0) { $0 + $1.cents })) } } } }
            if !even.isEmpty, !open.isEmpty { Section { Text("Nothing between you and \(listed(even.map(\.id))).").foregroundStyle(.secondary) } }
        }
        .safeAreaBar(edge: .bottom) { Button { add = true } label: { Label("Something was paid", systemImage: "plus").font(.headline).frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).foregroundStyle(Color(.systemBackground)).controlSize(.large).padding(.horizontal, 20).padding(.bottom, 6) }
        .navigationTitle("Even").toolbarTitleDisplayMode(.inline)
        .sensoryFeedback(.success, trigger: open.count) { $1 < $0 }
    }

    /// The name is the only coloured word.
    private func sentence(_ f: Friend) -> some View {
        let sum = book.owes(f.id), last = book.paid.first { !$0.settles && ($0.by == f.id || $0.with.contains(f.id)) && ($0.by == f.id || $0.by == Book.me) }
        return VStack(alignment: .leading, spacing: 3) {
            Text(sum > 0 ? "\(Text(f.id).foregroundStyle(f.colour)) owes you \(money(sum))" : "You owe \(Text(f.id).foregroundStyle(f.colour)) \(money(sum))").font(.title2.weight(.semibold)).monospacedDigit()
            if let last { Text("Last: \(last.what.lowercasedFirst)").font(.subheadline).foregroundStyle(.secondary) }
        }
        .padding(.vertical, 6)
    }

    private var start: some View {
        VStack(alignment: .leading, spacing: 14) {
            Beam(lean: 0, left: Array(Book.all.prefix(3))).frame(height: 260)
            Text(Launch.screen == "empty" ? "Nobody owes\nanybody" : "Friends,\nand nothing\nbetween them").font(.system(size: big * 1.15, weight: .bold)).tracking(-1).fixedSize(horizontal: false, vertical: true)
            Text("Write down what was paid, the way you would say it. Even does the sums, down to the odd cent.").font(.title3).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 0)
            Button { add = true } label: { Text("Something was paid").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).foregroundStyle(Color(.systemBackground)).controlSize(.large)
            Button("Look at a made-up example") { withAnimation { book.sample() } }.frame(maxWidth: .infinity, minHeight: 44)
        }
        .padding(.horizontal, 24).padding(.bottom, 8)
    }
}

nonisolated extension String { var lowercasedFirst: String { prefix(1).lowercased() + dropFirst() } }
