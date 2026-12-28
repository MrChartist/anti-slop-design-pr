import SwiftUI

// MARK: The part. Copy from here.

/// A table that keeps its names in sight. The names stand still, the figures slide under them; a press on a heading sorts, a second press turns it round.
struct SlideTable<Row: Identifiable>: View {
    struct Column: Identifiable { let id: String; let value: (Row) -> Double; let show: (Row) -> String }
    let rows: [Row]
    let name: (Row) -> String
    let columns: [Column]
    @State private var by: String?
    @State private var up = false
    @State private var slid = false
    @ScaledMetric(relativeTo: .body) private var high = 50.0
    @ScaledMetric(relativeTo: .body) private var first = 138.0
    @ScaledMetric(relativeTo: .body) private var wide = 98.0

    init(rows: [Row], columns: [Column], by: String? = nil, name: @escaping (Row) -> String) { self.rows = rows; self.columns = columns; self.name = name; _by = State(initialValue: by) }

    var body: some View {
        let list = sorted
        HStack(alignment: .top, spacing: 0) {
            VStack(alignment: .leading, spacing: 0) { Color.clear.frame(height: high); ForEach(list) { r in Text(name(r)).font(.body.weight(.semibold)).lineLimit(2).minimumScaleFactor(0.8).frame(width: first, height: high, alignment: .leading).overlay(alignment: .bottom) { Divider() } } }
                .background(.background).overlay(alignment: .trailing) { Rectangle().fill(.separator).frame(width: slid ? 1 : 0) }.zIndex(1)
            ScrollView(.horizontal) {
                VStack(alignment: .trailing, spacing: 0) {
                    HStack(spacing: 0) { ForEach(columns) { c in Button { withAnimation(.smooth) { if by == c.id { up.toggle() } else { by = c.id; up = false } } } label: { HStack(spacing: 4) { if by == c.id { Image(systemName: up ? "arrow.up" : "arrow.down").font(.caption.bold()) }; Text(c.id).multilineTextAlignment(.trailing).lineLimit(2) }.font(.subheadline.weight(by == c.id ? .bold : .regular)).frame(width: wide, height: high, alignment: .trailing).contentShape(.rect) }.buttonStyle(.plain).accessibilityHint("Sorts the table") } }
                    ForEach(list) { r in HStack(spacing: 0) { ForEach(columns) { c in Text(c.show(r)).monospacedDigit().fontWeight(by == c.id ? .bold : .regular).frame(width: wide, height: high, alignment: .trailing).accessibilityLabel("\(name(r)), \(c.id): \(c.show(r))") } }.overlay(alignment: .bottom) { Divider() } }
                }
                .padding(.trailing, 4)
            }
            .scrollIndicators(.hidden).onScrollGeometryChange(for: Bool.self) { $0.contentOffset.x > 2 } action: { slid = $1 }
        }
        .sensoryFeedback(.selection, trigger: up).sensoryFeedback(.selection, trigger: by)
    }
    private var sorted: [Row] { guard let c = columns.first(where: { $0.id == by }) else { return rows }; return rows.sorted { up ? c.value($0) < c.value($1) : c.value($0) > c.value($1) } }
}

// MARK: In use

private struct J7Flour: Identifiable { let id: String, protein: Double, water: Double, price: Double, rise: Double, keeps: Double }

struct J7Demo: View {
    private let flours = [J7Flour(id: "White wheat", protein: 10.5, water: 60, price: 1.1, rise: 9, keeps: 12), J7Flour(id: "Strong wheat", protein: 13.8, water: 70, price: 1.6, rise: 10, keeps: 12), J7Flour(id: "Whole wheat", protein: 13.0, water: 78, price: 1.4, rise: 6, keeps: 4), J7Flour(id: "Rye", protein: 8.2, water: 85, price: 1.3, rise: 3, keeps: 5), J7Flour(id: "Spelt", protein: 12.4, water: 64, price: 2.4, rise: 6, keeps: 6), J7Flour(id: "Einkorn", protein: 15.1, water: 58, price: 3.9, rise: 4, keeps: 5), J7Flour(id: "Buckwheat", protein: 11.7, water: 90, price: 2.8, rise: 1, keeps: 3), J7Flour(id: "Barley", protein: 9.9, water: 74, price: 1.8, rise: 2, keeps: 5)]
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Which flour drinks how much").font(.title.bold()).fixedSize(horizontal: false, vertical: true)
                SlideTable(rows: flours, columns: [.init(id: "Water", value: \.water) { "\(Int($0.water)) %" }, .init(id: "Protein", value: \.protein) { "\($0.protein.formatted(.number.precision(.fractionLength(1)))) g" }, .init(id: "Rises", value: \.rise) { "\(Int($0.rise)) of 10" }, .init(id: "Price a kilo", value: \.price) { $0.price.formatted(.currency(code: "EUR")) }, .init(id: "Keeps", value: \.keeps) { "\(Int($0.keeps)) months" }], by: Ask.state == "sorted" ? "Water" : nil) { $0.id }
                Text("Sample figures. Water is the share of the flour’s weight.").font(.footnote).foregroundStyle(.secondary)
            }
            .padding(20)
        }
        .navigationTitle("Flours").toolbarTitleDisplayMode(.inline)
    }
}
