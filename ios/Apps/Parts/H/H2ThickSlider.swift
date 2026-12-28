import SwiftUI

// MARK: The part. Copy from here.

/// A slider as thick as a thumb, for things one sets by feel: light, sound, warmth. It moves by as much as the finger moves, never jumps to it, and gives a little when pulled past its end.
///
///     ThickSlider("Volume", value: $volume) { Image(systemName: "speaker.wave.3.fill", variableValue: $0) }
///         .frame(width: 92, height: 230)
///
/// VoiceOver finds one value in percent that goes up and down by ten. With reduced motion it does not stretch.
struct ThickSlider<Mark: View>: View {
    let name: String
    @Binding var value: Double
    let mark: (Double) -> Mark
    @State private var from: Double?
    @State private var over = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm

    init(_ name: String, value: Binding<Double>, @ViewBuilder mark: @escaping (Double) -> Mark) { self.name = name; _value = value; self.mark = mark }

    var body: some View {
        GeometryReader { room in
            let tall: Double = room.size.height, wide: Double = room.size.width, shape = RoundedRectangle(cornerRadius: min(wide, tall) * 0.36), thin: Double = 1 - abs(over) * 0.07, long: Double = 1 + abs(over) * 0.09
            ZStack(alignment: .bottom) {
                Color.black.opacity(0.22)
                Rectangle().fill(.white.opacity(from == nil ? 0.88 : 0.97)).frame(height: tall * value)
                mark(value).font(.title.weight(.semibold)).foregroundStyle(value > 0.2 ? Color.black.opacity(0.72) : Color.white).frame(width: wide, height: 34).padding(.bottom, 18).accessibilityHidden(true)
            }
            .clipShape(shape).glassEffect(.regular.interactive(), in: shape)
            .overlay(alignment: .top) { if from != nil { Text(value, format: .percent.precision(.fractionLength(0))).font(.title3.weight(.semibold)).monospacedDigit().offset(y: -36).transition(.opacity) } }
            .scaleEffect(x: thin, y: long, anchor: over > 0 ? .bottom : .top).contentShape(shape)
            .gesture(DragGesture(minimumDistance: 0).onChanged { pull($0.translation.height / tall) }.onEnded { _ in letGo() })
        }
        .sensoryFeedback(.impact(flexibility: .rigid, intensity: 0.8), trigger: value == 0 || value == 1) { $1 }
        .accessibilityElement().accessibilityLabel(name).accessibilityValue(Text(value, format: .percent.precision(.fractionLength(0)))).accessibilityAdjustableAction { way in let by: Double = way == .increment ? 0.1 : -0.1; value = min(1, max(0, value + by)) }
    }

    private func pull(_ far: Double) {
        let start = from ?? value; if from == nil { withAnimation(.easeOut(duration: 0.15)) { from = value } }
        let wish: Double = start - far; value = min(1, max(0, wish)); over = calm ? 0 : tanh((wish - value) * 2.4)
    }
    private func letGo() { withAnimation(calm ? nil : .spring(duration: 0.4, bounce: 0.4)) { from = nil; over = 0 } }
}

// MARK: In use

/// The back room in the evening. The light on the wall is the light on the slider.
struct H2Demo: View {
    @State private var light = Ask.state == "dark" ? 0.12 : 0.74
    @State private var sound = Ask.state == "dark" ? 0.0 : 0.38
    @ScaledMetric(relativeTo: .title) private var wide = 92.0

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Spacer()
            Text("The back room").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
            Text(says).font(.title3).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity).animation(.easeInOut(duration: 0.2), value: says)
            GlassEffectContainer(spacing: 14) {
                HStack(spacing: 14) {
                    ThickSlider("Light", value: $light) { v in Image(systemName: v > 0.5 ? "sun.max.fill" : "sun.min.fill").contentTransition(.symbolEffect(.replace)).scaleEffect(0.82 + 0.34 * v) }.frame(width: min(wide, 130))
                    ThickSlider("Radio", value: $sound) { v in Image(systemName: v == 0 ? "speaker.slash.fill" : "speaker.wave.3.fill", variableValue: v).contentTransition(.symbolEffect(.replace)) }.frame(width: min(wide, 130))
                }
            }
            .frame(height: 220).padding(.top, 44)
        }
        .foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background {
            ZStack {
                Color.black.overlay { Photo("banana.webp").scaledToFill() }.clipped()
                Color(red: 0.02, green: 0.03, blue: 0.08).opacity(0.86 * (1 - light))
                LinearGradient(colors: [.clear, .black.opacity(0.72)], startPoint: UnitPoint(x: 0.5, y: 0.30), endPoint: UnitPoint(x: 0.5, y: 0.72))
            }
            .ignoresSafeArea()
        }
        .environment(\.colorScheme, .dark).toolbar(.hidden, for: .tabBar)
    }

    private var says: String {
        let seen = light < 0.15 ? "Dark enough for a film" : light < 0.45 ? "Light for talking" : light < 0.8 ? "Light for reading" : "Light for finding an earring"
        return seen + (sound == 0 ? ", and the radio is quiet." : sound < 0.3 ? ", with the radio low." : sound < 0.7 ? ", with the radio on." : ", and the neighbours are listening too.")
    }
}
