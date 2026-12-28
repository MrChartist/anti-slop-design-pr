import SwiftUI

// MARK: The part. Copy from here.

/// One thing that can be done with a row.
struct RowAct: Identifiable {
    let title: String, symbol: String
    var tint = Color.gray
    var side = HorizontalEdge.trailing
    var role: ButtonRole?
    let act: () -> Void
    var id: String { title }
}

extension View {
    /// Swipe actions that nobody has to discover: the same list of acts is behind the swipe, in the menu of a long press, and in the actions VoiceOver offers.
    ///
    ///     row.rowActs([RowAct(title: "Handed over", symbol: "hand.thumbsup", tint: .green, side: .leading) { give(parcel) },
    ///                  RowAct(title: "Ring again", symbol: "bell", tint: .blue) { ring(parcel) }])
    ///
    /// The first act on each side is the one a full swipe does. Pass `full: false` when a slip would hurt.
    func rowActs(_ acts: [RowAct], full: Bool = true) -> some View {
        let lead = acts.filter { $0.side == .leading }, trail = acts.filter { $0.side == .trailing }
        return self
            .swipeActions(edge: .leading, allowsFullSwipe: full) { ForEach(lead) { RowActButton(act: $0).tint($0.tint) } }
            .swipeActions(edge: .trailing, allowsFullSwipe: full) { ForEach(trail) { RowActButton(act: $0).tint($0.tint) } }
            .contextMenu { ForEach(acts) { RowActButton(act: $0) } }
    }
}

private struct RowActButton: View {
    let act: RowAct
    var body: some View { Button(role: act.role) { act.act() } label: { Label(act.title, systemImage: act.symbol) } }
}

// MARK: In use

private nonisolated struct E3Parcel: Identifiable {
    nonisolated enum Form { case box, tube, bag, crate }
    let id: String, place: String, since: String, shape: Form
    var rung = false, given = false
}

/// The shop on the corner keeps parcels for the street.
struct E3Demo: View {
    @State private var parcels = [
        E3Parcel(id: "Berg, number 12", place: "Under the counter", since: "since this morning", shape: .box, given: Ask.state == "done"),
        E3Parcel(id: "Family Okoro, number 4", place: "By the back door", since: "since Saturday", shape: .crate),
        E3Parcel(id: "Lind, number 31", place: "Behind the umbrellas", since: "since Saturday", shape: .tube, rung: true),
        E3Parcel(id: "Moreau, number 7", place: "Top shelf", since: "since Wednesday", shape: .bag),
        E3Parcel(id: "Sato, number 19", place: "Under the counter", since: "since Tuesday", shape: .box, given: true),
    ]
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let here = parcels.filter { !$0.given }, gone = parcels.filter(\.given), dark = scheme == .dark
        List {
            Section {
                ForEach(here) { p in
                    row(p).rowActs([
                        RowAct(title: "Handed over", symbol: "checkmark", tint: Color(red: 0.10, green: 0.48, blue: 0.36), side: .leading) { change(p) { $0.given = true } },
                        RowAct(title: p.rung ? "Ring again" : "Ring them", symbol: "bell", tint: Color(red: 0.16, green: 0.36, blue: 0.66)) { change(p) { $0.rung = true } },
                        RowAct(title: "Send back", symbol: "arrow.uturn.left", tint: Color(red: 0.66, green: 0.24, blue: 0.16)) { withAnimation { parcels.removeAll { $0.id == p.id } } },
                    ])
                }
            } header: { Text(here.isEmpty ? "Nothing is waiting" : "Waiting") } footer: { if !here.isEmpty { Text("Swipe right when a parcel is handed over. Swipe left, or hold, for the rest.") } }
            if !gone.isEmpty {
                Section("Handed over today") {
                    ForEach(gone) { p in row(p).rowActs([RowAct(title: "Not yet", symbol: "arrow.uturn.backward", tint: Color(red: 0.42, green: 0.42, blue: 0.46)) { change(p) { $0.given = false } }]) }
                }
            }
        }
        .scrollContentBackground(.hidden).background(dark ? Color(red: 0.07, green: 0.09, blue: 0.12) : Color(red: 0.84, green: 0.89, blue: 0.93))
        .navigationTitle("Parcels")
        .sensoryFeedback(.success, trigger: gone.count) { $1 > $0 }
    }

    private func row(_ p: E3Parcel) -> some View {
        HStack(spacing: 14) {
            E3Drawing(shape: p.shape).frame(width: 62, height: 54).opacity(p.given ? 0.45 : 1)
            VStack(alignment: .leading, spacing: 2) {
                Text(p.id).font(.headline)
                Text(p.given ? "Handed over" : "\(p.place), \(p.since)").font(.subheadline).foregroundStyle(.secondary)
                if p.rung, !p.given { HStack(spacing: 5) { Image(systemName: "bell.fill").accessibilityHidden(true); Text("They know") }.font(.subheadline).foregroundStyle(.secondary) }
            }
            .fixedSize(horizontal: false, vertical: true).alignmentGuide(.listRowSeparatorLeading) { $0[.leading] }
        }
        .padding(.vertical, 4).accessibilityElement(children: .combine)
    }
    private func change(_ p: E3Parcel, _ how: (inout E3Parcel) -> Void) { withAnimation(.smooth) { if let i = parcels.firstIndex(where: { $0.id == p.id }) { how(&parcels[i]) } } }
}

/// What to look for in the store room: the parcel itself, in its own shape.
private struct E3Drawing: View {
    let shape: E3Parcel.Form
    nonisolated static let front = Color(red: 0.76, green: 0.59, blue: 0.41), top = Color(red: 0.86, green: 0.71, blue: 0.53), side = Color(red: 0.60, green: 0.44, blue: 0.29), tape = Color(red: 0.93, green: 0.85, blue: 0.69), label = Color.white
    var body: some View {
        Canvas { space, size in
            let w = size.width, h = size.height
            switch shape {
            case .box: E3Drawing.block(space, CGRect(x: 4, y: h * 0.34, width: w * 0.66, height: h * 0.60), depth: 13)
            case .crate: E3Drawing.block(space, CGRect(x: 0, y: h * 0.22, width: w * 0.80, height: h * 0.76), depth: 12)
            case .tube:
                var turned = space; turned.translateBy(x: w / 2, y: h * 0.56); turned.rotate(by: .degrees(-24))
                turned.fill(Path(roundedRect: CGRect(x: -w * 0.48, y: -9, width: w * 0.96, height: 18), cornerRadius: 5), with: .color(E3Drawing.front))
                turned.fill(Path(CGRect(x: -w * 0.48, y: -9, width: w * 0.96, height: 5)), with: .color(E3Drawing.top)); turned.fill(Path(ellipseIn: CGRect(x: w * 0.42, y: -9, width: 9, height: 18)), with: .color(E3Drawing.side))
                turned.fill(Path(CGRect(x: -14, y: -9, width: 22, height: 14)), with: .color(E3Drawing.label))
            case .bag:
                let bag = CGRect(x: w * 0.10, y: h * 0.16, width: w * 0.76, height: h * 0.76)
                space.fill(Path(roundedRect: bag, cornerRadius: 4), with: .color(Color(red: 0.86, green: 0.66, blue: 0.24)))
                space.fill(Path { $0.move(to: bag.origin); $0.addLine(to: CGPoint(x: bag.maxX, y: bag.minY)); $0.addLine(to: CGPoint(x: bag.midX, y: bag.minY + 19)); $0.closeSubpath() }, with: .color(Color(red: 0.74, green: 0.54, blue: 0.16)))
                space.fill(Path(CGRect(x: bag.midX - 4, y: bag.maxY - 17, width: 22, height: 11)), with: .color(E3Drawing.label))
            }
        }
        .accessibilityHidden(true)
    }
    private nonisolated static func block(_ space: GraphicsContext, _ box: CGRect, depth d: Double) {
        let up = d * 0.62
        space.fill(Path(box), with: .color(front))
        space.fill(Path { $0.move(to: box.origin); $0.addLine(to: CGPoint(x: box.minX + d, y: box.minY - up)); $0.addLine(to: CGPoint(x: box.maxX + d, y: box.minY - up)); $0.addLine(to: CGPoint(x: box.maxX, y: box.minY)); $0.closeSubpath() }, with: .color(top))
        space.fill(Path { $0.move(to: CGPoint(x: box.maxX, y: box.minY)); $0.addLine(to: CGPoint(x: box.maxX + d, y: box.minY - up)); $0.addLine(to: CGPoint(x: box.maxX + d, y: box.maxY - up)); $0.addLine(to: CGPoint(x: box.maxX, y: box.maxY)); $0.closeSubpath() }, with: .color(side))
        let m = box.midX - 4
        space.fill(Path { $0.move(to: CGPoint(x: m, y: box.minY)); $0.addLine(to: CGPoint(x: m + d, y: box.minY - up)); $0.addLine(to: CGPoint(x: m + d + 8, y: box.minY - up)); $0.addLine(to: CGPoint(x: m + 8, y: box.minY)); $0.closeSubpath() }, with: .color(tape))
        space.fill(Path(CGRect(x: m, y: box.minY, width: 8, height: 9)), with: .color(tape)); space.fill(Path(CGRect(x: box.minX + 5, y: box.maxY - 14, width: 15, height: 9)), with: .color(label))
    }
}
