import SwiftUI

/// Pull the beam level to say it is settled. A button does the same.
struct FriendView: View {
    let friend: Friend
    @Environment(Book.self) private var book
    @State private var pull = 0.0
    @State private var over = false
    @ScaledMetric(relativeTo: .largeTitle) private var big = 40.0

    var body: some View {
        let sum = book.owes(friend.id), lean = Beam.lean(sum), shown = lean * (1 - pull)
        List {
            Section {
                VStack(alignment: .leading, spacing: 10) {
                    Beam(lean: shown, left: [friend]).frame(height: 210).contentShape(.rect)
                        .gesture(DragGesture(minimumDistance: 6).onChanged { move in
                            guard sum != 0 else { return }
                            pull = min(1, max(0, abs(move.translation.height) / 130)); over = pull > 0.96
                        }.onEnded { _ in if over { book.settle(friend.id); pull = 0; over = false } else { withAnimation(.spring(duration: 0.6, bounce: 0.4)) { pull = 0 } } })
                    Text(sum == 0 ? "You and \(friend.id)\nare even" : over ? "Let go,\nand it is settled" : sum > 0 ? "\(friend.id) owes you \(money(sum))" : "You owe \(friend.id) \(money(sum))").font(.system(size: big, weight: .bold)).tracking(-0.8).contentTransition(.numericText()).fixedSize(horizontal: false, vertical: true)
                    if sum != 0 { Text(over ? " " : "Pull the plank level when the money has changed hands.").foregroundStyle(.secondary) }
                }
                .listRowBackground(Color.clear).listRowInsets(EdgeInsets(top: 0, leading: 4, bottom: 8, trailing: 4))
            }
            Section {
                ForEach(book.paid.filter { ($0.by == friend.id && $0.with.contains(Book.me)) || ($0.by == Book.me && $0.with.contains(friend.id)) }) { p in
                    let part = p.by == Book.me ? p.part(friend.id) : p.part(Book.me)
                    LabeledContent {
                        Text(money(part)).monospacedDigit().foregroundStyle(.primary)
                    } label: {
                        Text(p.what)
                        Text(p.settles ? p.on.formatted(.dateTime.day().month(.wide)) : "\(p.by == Book.me ? "You" : p.by) paid \(money(p.cents)) for \(p.with.count) on \(p.on.formatted(.dateTime.day().month()))")
                    }
                }
                .onDelete { at in let rows = book.paid.filter { ($0.by == friend.id && $0.with.contains(Book.me)) || ($0.by == Book.me && $0.with.contains(friend.id)) }; let gone = Set(at.map { rows[$0].id }); book.paid.removeAll { gone.contains($0.id) } }
            }
        }
        .navigationTitle(friend.id).toolbarTitleDisplayMode(.inline)
        .toolbar { if sum != 0 { ToolbarItemGroup(placement: .topBarTrailing) { ShareLink(item: sum > 0 ? "Hi \(friend.id), it is \(money(sum)) between us. No hurry." : "Hi \(friend.id), I still owe you \(money(sum)). How shall I send it?"); Button("Settled", systemImage: "checkmark") { withAnimation(.spring) { book.settle(friend.id) } } } } }
        .sensoryFeedback(.success, trigger: over) { $1 }
    }
}

struct TripView: View {
    let trip: String
    @Environment(Book.self) private var book

    var body: some View {
        let all = book.paid.filter { $0.trip == trip }, moves = book.fewest(trip)
        List {
            Section {
                ForEach(moves, id: \.from) { m in
                    Text("\(m.from) \(m.from == Book.me ? "give" : "gives") \(m.to == Book.me ? "you" : m.to) \(money(m.cents))").font(.title2.weight(.semibold)).monospacedDigit().padding(.vertical, 5)
                }
            } header: { Text(moves.count == 1 ? "One payment and it is even" : "\(moves.count) payments and it is even") } footer: { Text("\(money(all.reduce(0) { $0 + $1.cents })) in all. Nothing else has to move.") }
            Section("What was paid") { ForEach(all) { p in LabeledContent { Text(money(p.cents)).monospacedDigit().foregroundStyle(.primary) } label: { Text(p.what); Text(whom(p)) } } }
        }
        .navigationTitle(trip)
    }
}

/// Who paid and who it was for, as one would say it.
func whom(_ p: Paid) -> String {
    let others = p.with.filter { $0 != p.by }.map { $0 == Book.me ? "you" : $0 }
    return others.isEmpty ? "\(p.by) paid" : p.with.contains(p.by) ? "\(p.by) paid, shared with \(listed(others))" : "\(p.by) paid for \(listed(others))"
}
