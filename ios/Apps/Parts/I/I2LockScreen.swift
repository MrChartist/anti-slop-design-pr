import SwiftUI
import WidgetKit

// The three shapes are in ios/Shared/Parts/TideFaces.swift.

/// A Lock Screen with all three: one line above the clock, a wide and a round one below it.
struct I2Demo: View {
    var body: some View {
        let now = currentTime()
        VStack(spacing: 0) {
            HStack(spacing: 6) { Text(now.formatted(.dateTime.weekday(.abbreviated).day())); TideWord(now: now).labelStyle(.titleAndIcon) }.font(.title3.weight(.medium))
            Text(now.formatted(.dateTime.hour(.twoDigits(amPM: .omitted)).minute())).font(.system(size: 104, weight: .semibold, design: .rounded)).monospacedDigit().padding(.top, -4)
            HStack(spacing: 14) {
                TideRound(now: now).frame(width: 72, height: 72).background(.white.opacity(0.14), in: .circle)
                TideWide(now: now).frame(width: 160, height: 72)
                TideRound(now: now + 6 * 3600).frame(width: 72, height: 72).background(.white.opacity(0.14), in: .circle)
            }
            Spacer()
            Text("Lock Screen widgets lose their colour. These three speak through shape and weight alone.").font(.headline).multilineTextAlignment(.center).padding(24)
        }
        .foregroundStyle(.white).padding(.top, 20).frame(maxWidth: .infinity, maxHeight: .infinity).dynamicTypeSize(...DynamicTypeSize.xLarge)
        .background { ZStack { Photo("high.webp").scaledToFill(); LinearGradient(colors: [.black.opacity(0.45), .black.opacity(0.1), .black.opacity(0.65)], startPoint: .top, endPoint: .bottom) }.ignoresSafeArea() }.environment(\.colorScheme, .dark).preferredColorScheme(.dark)
    }
}
