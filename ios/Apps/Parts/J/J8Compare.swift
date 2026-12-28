import SwiftUI

// MARK: The part. Copy from here.

/// Two things side by side. What is the same is folded into one line at the end; only what differs takes up room, and the better side is set in heavy type.
struct Versus: View {
    struct Fact: Identifiable, Hashable { let id: String, a: String, b: String; var better: Side? = nil }
    enum Side { case a, b }
    let facts: [Fact]
    @State private var same = false

    var body: some View {
        let apart = facts.filter { $0.a != $0.b }, equal = facts.filter { $0.a == $0.b }
        VStack(alignment: .leading, spacing: 0) {
            ForEach(apart) { f in
                VStack(alignment: .leading, spacing: 6) { Text(f.id).font(.subheadline).foregroundStyle(.secondary); HStack(alignment: .firstTextBaseline, spacing: 18) { side(f.a, f.better == .a); side(f.b, f.better == .b) } }.padding(.vertical, 12).accessibilityElement(children: .combine); Divider()
            }
            if !equal.isEmpty { DisclosureGroup("The same in both: \(equal.count)", isExpanded: $same) { VStack(alignment: .leading, spacing: 8) { ForEach(equal) { Text("\($0.id): \($0.a)") } }.frame(maxWidth: .infinity, alignment: .leading).padding(.top, 8) }.font(.body).padding(.vertical, 14) }
        }
    }
    private func side(_ s: String, _ best: Bool) -> some View { Text(s).font(.title3.weight(best ? .bold : .regular)).frame(maxWidth: .infinity, alignment: .leading).fixedSize(horizontal: false, vertical: true) }
}

// MARK: In use

struct J8Demo: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                HStack(alignment: .top, spacing: 18) { plant("fern.webp", "Fern"); plant("agave.webp", "Agave") }
                Versus(facts: [.init(id: "Water", a: "Every three days", b: "Every three weeks", better: .b), .init(id: "Light", a: "A dark corner is fine", b: "Needs the window", better: .a), .init(id: "Cats", a: "Harmless", b: "Makes them ill", better: .a), .init(id: "When you forget it", a: "Hangs its head, comes back", b: "Does not notice", better: .b), .init(id: "Pot", a: "18 cm", b: "18 cm"), .init(id: "Winter", a: "Indoors", b: "Indoors")])
                Text("A cat at home settles it: take the fern.").font(.title3.weight(.semibold))
            }
            .padding(20)
        }
        .navigationTitle("Which one for the hall").toolbarTitleDisplayMode(.inline)
    }
    private func plant(_ file: String, _ name: String) -> some View { VStack(alignment: .leading, spacing: 8) { Color.clear.aspectRatio(0.86, contentMode: .fit).background { Photo(file).scaledToFill() }.clipShape(.rect(cornerRadius: 22, style: .continuous)); Text(name).font(.title2.bold()) } }
}
