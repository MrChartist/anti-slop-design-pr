import SwiftUI

// MARK: The part. Copy from here.

/// What a row says about the state of its thing. Always a symbol and a word, never only a colour.
nonisolated struct RowStatus: Equatable {
    let word: String, symbol: String, color: Color
}

/// A row for a system `List` that says up to five things: picture, name, second line, value, status.
///
///     FactRow("Croissants", detail: "Under the dome", value: "3 left", status: .init(word: "Nearly gone", symbol: "flame", color: .orange)) {
///         Image("croissant").resizable().scaledToFill()
///     }
///
/// The line between two rows starts at the words, not at the picture. At the very large text sizes, or when a long name needs the room,
/// the value moves below the name, so nothing is cut off. VoiceOver reads the row as one sentence.
struct FactRow<Picture: View>: View {
    let title: String
    let detail: String?, value: String?
    let status: RowStatus?
    let picture: Picture
    @ScaledMetric(relativeTo: .body) private var side = 54.0
    @Environment(\.dynamicTypeSize) private var type

    init(_ title: String, detail: String? = nil, value: String? = nil, status: RowStatus? = nil, @ViewBuilder picture: () -> Picture) {
        self.title = title; self.detail = detail; self.value = value; self.status = status; self.picture = picture()
    }

    var body: some View {
        HStack(alignment: type.isAccessibilitySize ? .top : .center, spacing: 14) {
            if Picture.self != EmptyView.self {
                Color.clear.frame(width: min(side, 84), height: min(side, 84)).overlay { picture }.clipShape(.rect(cornerRadius: 14)).accessibilityHidden(true)
            }
            Group {
                if type.isAccessibilitySize { below } else { ViewThatFits(in: .horizontal) { beside; below } }
            }
            .alignmentGuide(.listRowSeparatorLeading) { $0[.leading] }
        }
        .padding(.vertical, 3)
        .accessibilityElement(children: .combine)
    }

    private var beside: some View {
        HStack(alignment: .firstTextBaseline, spacing: 12) {
            VStack(alignment: .leading, spacing: 2) { name(lines: 1); second }
            Spacer(minLength: 0)
            VStack(alignment: .trailing, spacing: 2) { figure; state }.fixedSize()
        }
    }
    private var below: some View {
        VStack(alignment: .leading, spacing: 3) { name(lines: nil); second; figure; state }.frame(maxWidth: .infinity, alignment: .leading)
    }

    private func name(lines: Int?) -> some View { Text(title).font(.body.weight(.medium)).foregroundStyle(Color.primary).lineLimit(lines) }
    @ViewBuilder private var second: some View { if let detail { Text(detail).font(.subheadline).foregroundStyle(Color.secondary).fixedSize(horizontal: false, vertical: true).multilineTextAlignment(.leading) } }
    @ViewBuilder private var figure: some View { if let value { Text(value).font(.body).foregroundStyle(status == nil ? Color.secondary : Color.primary).monospacedDigit().contentTransition(.numericText()) } }
    @ViewBuilder private var state: some View {
        if let status { Label(status.word, systemImage: status.symbol).labelStyle(TightLabel()).font(.subheadline).foregroundStyle(status.color).transition(.opacity) }
    }
}

extension FactRow where Picture == EmptyView {
    init(_ title: String, detail: String? = nil, value: String? = nil, status: RowStatus? = nil) { self.init(title, detail: detail, value: value, status: status) { EmptyView() } }
}

/// Symbol and word close together, for a second line.
private struct TightLabel: LabelStyle {
    func makeBody(configuration: Configuration) -> some View { HStack(alignment: .firstTextBaseline, spacing: 4) { configuration.icon.imageScale(.small); configuration.title } }
}

// MARK: In use

private nonisolated struct E1Good: Identifiable { let id: String, detail: String, file: String, one: String, many: String; var left: Int }

/// The counter of a small bakery. One press on a row is one sold.
struct E1Demo: View {
    @State private var goods = [
        E1Good(id: "Baguettes", detail: "Out of the oven at 6:40", file: "bread.webp", one: "1 left", many: "left", left: 14),
        E1Good(id: "Croissants", detail: "Under the glass dome", file: "buns.webp", one: "1 left", many: "left", left: 3),
        E1Good(id: "Tomato soup", detail: "With lentils, until two", file: "soup.webp", one: "1 bowl", many: "bowls", left: 0),
    ]
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        List {
            Section {
                ForEach($goods) { $good in
                    Button { withAnimation(.snappy) { good.left = max(0, good.left - 1) } } label: {
                        FactRow(good.id, detail: good.detail, value: good.left == 0 ? nil : good.left == 1 ? good.one : "\(good.left) \(good.many)", status: status(good.left)) { Photo(good.file).scaledToFill().saturation(good.left == 0 ? 0 : 1) }
                    }
                    .accessibilityHint("Takes one off")
                    .contextMenu { Button("Put one back", systemImage: "arrow.uturn.backward") { withAnimation(.snappy) { good.left += 1 } } }
                }
            } header: { Text("On the counter") } footer: { Text("Press a row when you sell one. Hold it to put one back.") }
            Section("In the back") {
                FactRow("Rye flour", detail: "Second shelf, blue sacks", value: "4 sacks")
                FactRow("Butter", value: "2 kilos", status: RowStatus(word: "Order today", symbol: "cart", color: rust))
                FactRow("Paper bags", value: "1 box")
            }
            Section("Today") {
                FactRow("Next delivery", value: "11:30")
                FactRow("Closing", value: "18:00")
            }
        }
        .navigationTitle("Bakery")
        .sensoryFeedback(.impact(weight: .light), trigger: goods.map(\.left))
    }

    private var rust: Color { scheme == .dark ? Color(red: 1, green: 0.62, blue: 0.36) : Color(red: 0.70, green: 0.27, blue: 0.04) }
    private func status(_ left: Int) -> RowStatus? {
        switch left { case 0: RowStatus(word: "Sold out", symbol: "minus.circle", color: .secondary); case 1...3: RowStatus(word: "Nearly gone", symbol: "hourglass", color: rust); default: nil }
    }
}
