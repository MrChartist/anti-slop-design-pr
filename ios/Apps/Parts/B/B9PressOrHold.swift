import SwiftUI

// MARK: The part. Copy from here.

/// One button for the usual thing and for everything near it. A short press does the usual thing at once. A long press offers the rest. A small arrow says that there is more.
///
///     PressOrHold("Turn on", symbol: "lightbulb") { lamp.on() } more: { Button("Half as bright") { lamp.half() } }
///
/// It is the system's own menu with a first action. VoiceOver presses for the usual thing and finds the rest among its actions.
struct PressOrHold<More: View>: View {
    let title: String, symbol: String, act: () -> Void, more: More
    init(_ title: String, symbol: String, act: @escaping () -> Void, @ViewBuilder more: () -> More) { self.title = title; self.symbol = symbol; self.act = act; self.more = more() }

    var body: some View {
        Menu { more } label: {
            HStack(spacing: 14) {
                Label(title, systemImage: symbol).font(.title3.weight(.semibold)).contentTransition(.symbolEffect(.replace))
                Image(systemName: "chevron.up.chevron.down").font(.footnote.weight(.bold)).opacity(0.7).accessibilityHidden(true)
            }
            .frame(minHeight: 34)
        } primaryAction: { act() }
            .menuOrder(.fixed).menuStyle(.button).buttonStyle(.glass).buttonBorderShape(.capsule).controlSize(.extraLarge)
            .accessibilityHint("Hold for more").accessibilityActions { more }
    }
}

// MARK: In use

/// The lamp by the window at home. Press for on and off, hold for how bright and how long.
struct B9Demo: View {
    @State private var light: Double = ["lit": 1.0, "low": 0.35][Ask.state ?? ""] ?? 0
    @State private var until = ""
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text(light == 0 ? "The window is dark" : "The lamp is on").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(light == 0 ? "Nobody is home before eight." : until.isEmpty ? "It stays on until somebody turns it off." : until).font(.title3).fixedSize(horizontal: false, vertical: true)
            PressOrHold(light == 0 ? "Turn it on" : "Turn it off", symbol: light == 0 ? "lightbulb" : "lightbulb.fill") { turn(light == 0 ? 1 : 0) } more: {
                Button("Bright", systemImage: "sun.max") { turn(1) }
                Button("Low, for the evening", systemImage: "sun.min") { turn(0.35) }
                Divider()
                Button("On until midnight", systemImage: "moon") { turn(0.7, "It goes off at midnight.") }
                Button("As if we were home", systemImage: "house") { turn(0.7, "It goes on and off by itself until you are back.") }
            }
            .padding(.top, 14)
        }
        .contentTransition(.opacity).foregroundStyle(.white).padding(.horizontal, 24).padding(.bottom, 16).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background { B9Window(light: light).ignoresSafeArea() }
        .environment(\.colorScheme, .dark).sensoryFeedback(.impact(weight: .medium), trigger: light)
    }
    private func turn(_ much: Double, _ words: String = "") { withAnimation(calm ? .easeInOut(duration: 0.2) : .easeOut(duration: 0.7)) { light = much; until = words } }
}

/// The room at dusk, with real light falling out of the lamp in the picture.
private struct B9Window: View {
    let light: Double
    private let lamp = UnitPoint(x: 0.76, y: 0.665)
    var body: some View {
        Color.clear
            .overlay(alignment: .trailing) { Photo("banana.webp").scaledToFill() }
            .overlay { Color(red: 0.02, green: 0.05, blue: 0.13).opacity(0.74 - light * 0.30) }
            .overlay {
                GeometryReader { room in
                    let w = room.size.width, h = room.size.height, at = CGPoint(x: w * lamp.x, y: h * lamp.y)
                    ZStack {
                        RadialGradient(colors: [Color(red: 1, green: 0.76, blue: 0.40).opacity(0.62), Color(red: 1, green: 0.62, blue: 0.24).opacity(0.18), .clear], center: lamp, startRadius: 0, endRadius: w * 0.95)
                        Path { $0.move(to: CGPoint(x: at.x - w * 0.20, y: at.y)); $0.addLine(to: CGPoint(x: at.x + w * 0.20, y: at.y)); $0.addLine(to: CGPoint(x: at.x + w * 0.62, y: h)); $0.addLine(to: CGPoint(x: at.x - w * 0.62, y: h)); $0.closeSubpath() }
                            .fill(LinearGradient(colors: [Color(red: 1, green: 0.86, blue: 0.58).opacity(0.60), .clear], startPoint: lamp, endPoint: UnitPoint(x: 0.76, y: 0.98))).blur(radius: 14)
                    }
                    .blendMode(.plusLighter).opacity(light)
                }
            }
            .overlay { LinearGradient(colors: [.clear, .black.opacity(0.74)], startPoint: UnitPoint(x: 0.5, y: 0.60), endPoint: UnitPoint(x: 0.5, y: 0.88)) }
            .clipped().accessibilityHidden(true)
    }
}
