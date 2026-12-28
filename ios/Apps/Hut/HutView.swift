import SwiftUI

/// One hut: nights, then beds, then one button. All on one page, each answer opening the next question.
struct HutView: View {
    let hut: Hut
    let done: () -> Void
    @Environment(Trips.self) private var trips
    @Environment(\.dismiss) private var dismiss
    @State private var from: Date?
    @State private var to: Date?
    @State private var beds: Set<Int> = []
    @State private var pay = Launch.screen == "pay"

    var body: some View {
        let nights = stay
        NavigationStack {
            ScrollViewReader { scroll in
                ScrollView {
                    VStack(alignment: .leading, spacing: 30) {
                        Color.clear.frame(height: 400).pictureGround(hut.picture)
                        VStack(alignment: .leading, spacing: 10) {
                            Text(hut.name).font(.largeTitle.bold()).tracking(-0.6)
                            Text(hut.about).font(.title3)
                            Text(hut.has.joined(separator: ". ") + ".").foregroundStyle(.secondary)
                            Text(hut.keeper + ".").foregroundStyle(.secondary)
                        }
                        .padding(.horizontal, 24)
                        VStack(alignment: .leading, spacing: 14) { Text(nights.isEmpty ? "Which nights?" : said(nights)).font(.title2.bold()).contentTransition(.opacity).padding(.horizontal, 24); Nights(hut: hut, from: $from, to: $to) }.id("nights")
                        if !nights.isEmpty { VStack(alignment: .leading, spacing: 14) { Text(beds.isEmpty ? "Which beds?" : beds.count == 1 ? "One bed" : "\(beds.count) beds").font(.title2.bold()).contentTransition(.numericText()); Bunks(hut: hut, taken: nights.reduce(into: Set<Int>()) { $0.formUnion(hut.taken($1)) }, mine: $beds) }.padding(.horizontal, 24).id("beds").transition(.opacity) }
                    }
                    .padding(.bottom, 30)
                }
                .ignoresSafeArea(edges: .top)
                .onChange(of: nights.count) { beds = beds.filter { bed in !nights.contains { hut.taken($0).contains(bed) } } }
                .onAppear { prepare() }.task { if let s = Launch.screen, ["nights", "beds", "pay"].contains(s) { try? await Task.sleep(for: .seconds(0.8)); scroll.scrollTo(s == "nights" ? "nights" : "beds", anchor: s == "nights" ? .top : .bottom) } }
            }
            .toolbar { ToolbarItem(placement: .cancellationAction) { Button("Back to the path", systemImage: "xmark", role: .cancel) { dismiss() } } }
            .safeAreaBar(edge: .bottom) { if !nights.isEmpty, !beds.isEmpty { Button { pay = true } label: { Text("Pay \(price(nights))").monospacedDigit().contentTransition(.numericText()).frame(maxWidth: .infinity) }.mainButton().controlSize(.large).padding(.horizontal, 20).padding(.bottom, 6).transition(.move(edge: .bottom).combined(with: .opacity)) } }
            .animation(.smooth, value: nights.count).animation(.smooth, value: beds.isEmpty)
            .sheet(isPresented: $pay) { check(nights).tint(.pine) }
        }
        // the path lends its pale tab colour to what it opens
        .tint(.pine)
    }

    private var stay: [Date] { guard let from else { return [] }; let end = to ?? from + 86400; return stride(from: from, to: end, by: 86400).map { $0 } }
    private func price(_ n: [Date]) -> String { (hut.price * Double(n.count * beds.count)).formatted(.currency(code: "EUR")) }
    private func said(_ n: [Date]) -> String { "\(n.count == 1 ? "One night" : "\(n.count) nights"), \(n[0].formatted(.dateTime.weekday(.wide))) to \((n.last! + 86400).formatted(.dateTime.weekday(.wide)))" }

    private func check(_ n: [Date]) -> some View {
        NavigationStack {
            List {
                Section { LabeledContent("Where", value: hut.name); if let f = n.first, let l = n.last { LabeledContent("Come", value: f.formatted(.dateTime.weekday(.wide).day().month(.wide))); LabeledContent("Go", value: (l + 86400).formatted(.dateTime.weekday(.wide).day().month(.wide))) }; LabeledContent("Beds", value: beds.sorted().map { "\($0 + 1)" }.formatted(.list(type: .and))); LabeledContent("In all") { Text(price(n)).font(.headline).foregroundStyle(.primary) } } footer: { Text("You can give it back until noon the day before, and get everything back.") }
                Section { Button { if let f = n.first { trips.stays.insert(Stay(hut: hut.id, from: f, nights: n.count, beds: beds.sorted(), code: "\(Int.random(in: 1000...9999))"), at: 0) }; pay = false; done() } label: { Text("Book it").frame(maxWidth: .infinity) }.mainButton().controlSize(.large).listRowInsets(EdgeInsets()).listRowBackground(Color.clear) } footer: { Text("A sample. The huts are made up and no money moves.") }
            }
            .navigationTitle("Is this right?").toolbarTitleDisplayMode(.inline)
        }
        .presentationDetents([.fraction(0.68), .large]).presentationBackground(.thickMaterial)
    }

    private func prepare() {
        guard let s = Launch.screen, ["nights", "beds", "pay"].contains(s) else { return }
        let day = Calendar.current.startOfDay(for: currentTime()); from = day + 86400; to = day + 3 * 86400
        if s != "nights" { let gone = stay.reduce(into: Set<Int>()) { $0.formUnion(hut.taken($1)) }; beds = Set((0..<hut.beds).filter { !gone.contains($0) }.prefix(2)) }
    }
}

/// A night lies between two days, so nights are what one presses. Every bed is a mark, and a free one is filled.
struct Nights: View {
    let hut: Hut
    @Binding var from: Date?
    @Binding var to: Date?

    var body: some View {
        let first = Calendar.current.startOfDay(for: currentTime())
        ScrollView(.horizontal) {
            HStack(spacing: 6) {
                ForEach(0..<28, id: \.self) { i in
                    let night = first + Double(i) * 86400, free = hut.free(night), on = from.map { night >= $0 && night < (to ?? $0 + 86400) } ?? false
                    Button { press(night) } label: {
                        VStack(spacing: 10) {
                            Text(night.formatted(.dateTime.weekday(.abbreviated))).font(.subheadline.weight(.medium))
                            Text(night.formatted(.dateTime.day())).font(.title2.weight(.semibold)).monospacedDigit()
                            Beds(free: free, all: hut.beds).frame(width: 30, height: 26)
                            Text(free == 0 ? "Full" : "\(free) left").font(.footnote).monospacedDigit()
                        }
                        .frame(width: 66).padding(.vertical, 14).foregroundStyle(on ? AnyShapeStyle(Color(.systemBackground)) : free == 0 ? AnyShapeStyle(.tertiary) : AnyShapeStyle(.primary)).background(on ? AnyShapeStyle(Color.pine) : AnyShapeStyle(Color(.secondarySystemBackground)), in: .rect(cornerRadius: 18))
                    }
                    .buttonStyle(.plain).disabled(free == 0)
                    .accessibilityLabel("Night of \(night.formatted(.dateTime.weekday(.wide).day().month(.wide)))").accessibilityValue(free == 0 ? "full" : "\(free) beds left").accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            .padding(.horizontal, 24)
        }
        .scrollIndicators(.hidden).dynamicTypeSize(...DynamicTypeSize.accessibility1).sensoryFeedback(.selection, trigger: from).sensoryFeedback(.selection, trigger: to)
    }

    /// The first press is one night. A later one after it stretches the stay, if no full night lies between.
    private func press(_ night: Date) {
        if let start = from, to == nil || to == start + 86400, night > start, !stride(from: start, through: night, by: 86400).contains(where: { hut.free($0) == 0 }) { to = night + 86400 } else { from = night; to = night + 86400 }
    }
}

/// One mark for each bed, filled while it is free.
struct Beds: View {
    let free: Int
    let all: Int
    var body: some View {
        Canvas { space, size in
            let across = all > 6 ? 4 : all > 4 ? 3 : all, rows = Int((Double(all) / Double(across)).rounded(.up)), w = min(8, size.width / Double(across) - 2.5), h = min(11, size.height / Double(rows) - 2.5), wide = Double(across) * (w + 2.5) - 2.5, high = Double(rows) * (h + 2.5) - 2.5
            for i in 0..<all {
                let box = CGRect(x: (size.width - wide) / 2 + Double(i % across) * (w + 2.5), y: (size.height - high) / 2 + Double(i / across) * (h + 2.5), width: w, height: h).insetBy(dx: 0.7, dy: 0.7), bed = Path(roundedRect: box, cornerRadius: 2)
                if i < free { space.fill(bed, with: .foreground) }; space.stroke(bed, with: .foreground, lineWidth: 1.4)
            }
        }
        .accessibilityHidden(true)
    }
}

/// The room from above. A bed is chosen by touching it.
struct Bunks: View {
    let hut: Hut
    let taken: Set<Int>
    @Binding var mine: Set<Int>

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12), count: 4), spacing: 26) {
                ForEach(0..<hut.beds, id: \.self) { bed in
                    let gone = taken.contains(bed), on = mine.contains(bed)
                    Button { if on { mine.remove(bed) } else { mine.insert(bed) } } label: {
                        VStack(spacing: 5) {
                            RoundedRectangle(cornerRadius: 7).fill(gone ? AnyShapeStyle(Color(.tertiarySystemFill)) : AnyShapeStyle(.white)).frame(height: 24).padding(.horizontal, 9).padding(.top, 9)
                            RoundedRectangle(cornerRadius: 9).fill(gone ? Color(.tertiarySystemFill) : on ? .pine : Color(red: 0.70, green: 0.33, blue: 0.22)).overlay { Text("\(bed + 1)").font(.title3.bold()).foregroundStyle(gone ? AnyShapeStyle(.tertiary) : on ? AnyShapeStyle(Color(.systemBackground)) : AnyShapeStyle(.white)) }.padding([.horizontal, .bottom], 5)
                        }
                        .frame(height: 126).background(Color(red: 0.62, green: 0.45, blue: 0.29).opacity(gone ? 0.25 : 1), in: .rect(cornerRadius: 13))
                    }
                    .buttonStyle(.plain).disabled(gone).accessibilityLabel("Bed \(bed + 1)").accessibilityValue(gone ? "taken" : on ? "yours" : "free").accessibilityAddTraits(on ? .isSelected : [])
                }
            }
            Text("Pale beds are taken on at least one of your nights.").font(.subheadline).foregroundStyle(.secondary)
        }
        .sensoryFeedback(.selection, trigger: mine)
    }
}
