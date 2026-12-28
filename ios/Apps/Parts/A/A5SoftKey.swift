import SwiftUI

// MARK: The part. Copy from here.

/// A round key of soft plastic. It stands up from its panel, goes in under the finger and stays in, with a lit ring, while its work is not done. Light comes from above.
///
///     Button("4") { call(4) }.buttonStyle(SoftKey(lit: called.contains(4), light: .orange))
///     Button("3") { }.buttonStyle(SoftKey()).disabled(true)
///
/// A lit key is announced as selected. The state is told by depth and by the ring, never by colour alone. Reduced motion changes it without a spring.
struct SoftKey: ButtonStyle {
    var lit = false
    var light = Color.orange
    var size = 64.0
    func makeBody(configuration: Configuration) -> some View { SoftKeyCap(label: configuration.label, down: configuration.isPressed || lit, lit: lit, light: light, size: size) }
}

/// The colour a panel must have for the keys to look cut from the same piece.
nonisolated extension ShapeStyle where Self == Color { static var softPanel: Color { Color(UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.145, green: 0.165, blue: 0.180, alpha: 1) : UIColor(red: 0.815, green: 0.845, blue: 0.860, alpha: 1) }) } }

private struct SoftKeyCap<Label: View>: View {
    let label: Label, down: Bool, lit: Bool, light: Color, size: Double
    @Environment(\.isEnabled) private var on
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        let night = scheme == .dark
        label.font(.title2.weight(.semibold)).minimumScaleFactor(0.6).lineLimit(1).foregroundStyle(.primary.opacity(on ? 1 : 0.5))
            .frame(width: size, height: size)
            .background {
                ZStack {
                    // pushed in: the shade falls inside the edge
                    Circle().fill(Color.softPanel.shadow(.inner(color: .black.opacity(night ? 0.70 : 0.34), radius: 6, x: 0, y: 5)).shadow(.inner(color: .white.opacity(night ? 0.10 : 0.75), radius: 3, x: 0, y: -2)))
                    // standing up: bright rim above, soft shade below
                    Circle().fill(Color.softPanel.shadow(.inner(color: .white.opacity(night ? 0.16 : 0.90), radius: 2, x: 0, y: 2)).shadow(.inner(color: .black.opacity(night ? 0.40 : 0.12), radius: 5, x: 0, y: -4)))
                        .background { Circle().fill(.black.opacity(night ? 0.55 : 0.26)).blur(radius: 7).offset(y: 8) }
                        .background { Circle().fill(.white.opacity(night ? 0.05 : 0.75)).blur(radius: 6).offset(y: -5) }
                        .opacity(down || !on ? 0 : 1)
                }
                .opacity(on ? 1 : 0.45)
            }
            .overlay { Circle().inset(by: -5).stroke(light, lineWidth: 3.5).opacity(lit ? 1 : 0) }
            .scaleEffect(down && !calm ? 0.965 : 1)
            .contentShape(.circle).animation(calm ? nil : .spring(duration: 0.22, bounce: 0.3), value: down)
            .sensoryFeedback(trigger: down) { $1 ? .impact(weight: .medium, intensity: 0.8) : .impact(weight: .light, intensity: 0.4) }
            .accessibilityAddTraits(lit ? .isSelected : [])
    }
}

// MARK: In use

/// The lift of a town library. A called floor stays lit until the lift has been there.
struct A5Demo: View {
    private let floors = [A5Floor(id: 5, name: "Roof garden"), A5Floor(id: 4, name: "Reading room"), A5Floor(id: 3, name: "Maps"), A5Floor(id: 2, name: "Music"), A5Floor(id: 1, name: "Children"), A5Floor(id: 0, name: "Street")]
    @State private var here = Ask.state == "called" ? 2 : 0
    @State private var called: [Int] = Ask.state == "called" ? [5, 1] : []
    @State private var arrived = 0
    @ScaledMetric(relativeTo: .title2) private var grown = 64.0

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .firstTextBaseline, spacing: 12) {
                    Text("The lift is at \(here == 0 ? "the street" : "floor \(here)")").font(.largeTitle.bold()).tracking(-0.6).contentTransition(.numericText(value: Double(here))).fixedSize(horizontal: false, vertical: true)
                    if let next = called.first, next != here { Image(systemName: next > here ? "arrow.up" : "arrow.down").font(.title.bold()).accessibilityLabel(next > here ? "Going up" : "Going down").transition(.opacity) }
                }
                Text(called.isEmpty ? "Press the floors you need." : "Next stop: \(name(called[0])).").font(.title3).padding(.top, 4)
                VStack(alignment: .leading, spacing: 20) { ForEach(floors) { row($0) } }.padding(.top, 32)
            }
            .padding(.horizontal, 24).padding(.bottom, 32).frame(maxWidth: .infinity, alignment: .leading)
        }
        .scrollBounceBehavior(.basedOnSize).background(Color.softPanel)
        .sensoryFeedback(.success, trigger: arrived)
        .task(id: called.isEmpty) { await ride() }
    }

    private func row(_ floor: A5Floor) -> some View {
        let shut = floor.id == 3, size = min(grown, 104)
        return HStack(spacing: 22) {
            Button { if floor.id != here, !called.contains(floor.id) { called.append(floor.id) } } label: { Text(floor.id == 0 ? "S" : "\(floor.id)") }
                .buttonStyle(SoftKey(lit: called.contains(floor.id), light: Color(red: 0.93, green: 0.42, blue: 0.04), size: size)).disabled(shut).accessibilityLabel(floor.name).accessibilityHint(shut ? "Closed today" : "")
            VStack(alignment: .leading, spacing: 1) {
                Text(floor.name).font(.title3.weight(floor.id == here ? .bold : .regular))
                if shut { Text("Closed today").font(.subheadline).foregroundStyle(.secondary) } else if floor.id == here { Text("The lift is here").font(.subheadline).foregroundStyle(.secondary).transition(.opacity) }
            }
            .accessibilityHidden(true)
        }
    }
    private func name(_ id: Int) -> String { floors.first { $0.id == id }?.name.lowercased() ?? "" }

    private func ride() async {
        while let next = called.first {
            try? await Task.sleep(for: .seconds(1.1)); if Task.isCancelled { return }
            withAnimation(.smooth) { if next != here { here += next > here ? 1 : -1 }; if here == next { called.removeFirst(); arrived += 1 } }
        }
    }
}

nonisolated private struct A5Floor: Identifiable { let id: Int, name: String }
