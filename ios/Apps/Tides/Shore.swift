import SwiftUI

/// The beach from straight above. The sand lies still, the marks are written in it, and the sea is a second picture that slides over both.
struct Shore: View {
    var level: Double
    var sun: Double
    var marks: [Mark] = []
    var range: Double = 1
    @Environment(\.accessibilityReduceMotion) private var calm

    /// Where the pictures were cut: their width, their height, and how far down the first line of foam lies.
    private static let wide = 1390.0, tall = 3352.0, foam = 399.0

    var body: some View {
        GeometryReader { space in
            let w = space.size.width, h = space.size.height, k = w / Self.wide
            ZStack(alignment: .top) {
                Photo("sand.webp").frame(width: w, height: max(h, 2000 * k)).colorMultiply(light)
                ForEach(marks) { mark in
                    WrittenInSand(text: mark.name, night: night).padding(.leading, 24).frame(width: w, alignment: .leading)
                        .offset(y: line(mark.height, h) - 34)
                }
                sea(w, k).colorMultiply(light).offset(y: line(level, h) - Self.foam * k)
            }
            .frame(width: w, height: h, alignment: .top).clipped()
        }
        .ignoresSafeArea()
        .accessibilityHidden(true)
    }

    private func line(_ metres: Double, _ h: Double) -> Double { h * (0.44 - 0.31 * metres / (Beach.highest * range)) }

    private func sea(_ w: Double, _ k: Double) -> some View {
        TimelineView(.animation(minimumInterval: 1 / 60, paused: calm)) { moment in
            let s = moment.date.timeIntervalSinceReferenceDate, wash = calm ? 0 : sin(s * 0.85) * 5 + sin(s * 0.47 + 1) * 4
            ZStack(alignment: .top) {
                // the thin sheet that runs further up, a moment after the wave
                Photo("sea.webp").frame(width: w, height: Self.tall * k).opacity(0.4).scaleEffect(x: -1).offset(y: calm ? -8 : -11 + sin(s * 0.85 - 0.9) * 9)
                Photo("sea.webp").frame(width: w, height: Self.tall * k).offset(y: wash)
            }
        }
    }

    /// 0 by day, 1 when the sun is well under.
    private var night: Double { min(1, max(0, (4 - sun) / 12)) }

    /// Daylight, the warm hour near the horizon, and night, laid over the sand and the sea.
    private var light: Color {
        let night = night, low = max(0, 1 - abs(sun - 3) / 9)
        func mix(_ day: Double, _ gold: Double, _ dark: Double) -> Double { (day * (1 - low) + gold * low) * (1 - night) + dark * night }
        return Color(red: mix(1, 1, 0.20), green: mix(1, 0.86, 0.29), blue: mix(1, 0.74, 0.52))
    }
}

/// A name drawn with a stick: dark where the sand is pressed in, light on the far edge.
struct WrittenInSand: View {
    let text: String
    /// At night the moon lies in the furrow, so the writing turns from dark to pale.
    var night = 0.0
    @ScaledMetric(relativeTo: .title2) private var size = 25.0

    var body: some View {
        HStack(spacing: 10) {
            Text(text).font(.system(size: min(size, 40), weight: .semibold, design: .serif).italic()).fixedSize()
            Capsule().frame(height: 2.5)
        }
        .foregroundStyle(Color(red: 0.33 + 0.43 * night, green: 0.21 + 0.61 * night, blue: 0.08 + 0.86 * night).opacity(0.82))
        .shadow(color: .white.opacity(0.55 * (1 - night)), radius: 0.4, y: 1.4)
    }
}
