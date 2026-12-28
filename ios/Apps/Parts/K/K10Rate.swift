import StoreKit
import SwiftUI

// MARK: The part. Copy from here.

/// Asks for a rating with Apple's own window, once per version, and only after the third good moment. It never asks "do you like us?" first: that would only send the unhappy ones elsewhere.
///
///     .askAfterGood(moments: bakedLoaves)
struct AskAfterGood: ViewModifier {
    let moments: Int
    var version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "1"
    @AppStorage("asked.version") private var asked = ""
    @Environment(\.requestReview) private var ask
    func body(content: Content) -> some View { content.task(id: moments) { guard moments >= 3, asked != version else { return }; try? await Task.sleep(for: .seconds(1.8)); guard !Task.isCancelled else { return }; asked = version; ask() } }
}
extension View { func askAfterGood(moments: Int) -> some View { modifier(AskAfterGood(moments: moments)) } }

// MARK: In use

/// The good moment here: the third loaf is out of the oven.
struct K10Demo: View {
    @State private var loaves = Ask.state == nil ? 2 : 3
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Spacer()
            Text(loaves < 3 ? "Two loaves so far" : "Your third loaf").font(.largeTitle.bold()).tracking(-0.6).contentTransition(.numericText())
            Text(loaves < 3 ? "Nobody asks you anything yet." : "Let it cool for an hour. Now is the one moment to ask, and Apple’s own window does it.").font(.title3).fixedSize(horizontal: false, vertical: true)
            if loaves < 3 { Button { withAnimation(.smooth) { loaves += 1 } } label: { Text("The third is done").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).tint(Color(red: 0.74, green: 0.40, blue: 0.12)).controlSize(.extraLarge).padding(.top, 10) }
        }
        .foregroundStyle(.white).padding(24).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading).environment(\.colorScheme, .dark)
        .background { ZStack { Photo("bread.webp").scaledToFill(); LinearGradient(colors: [.clear, .black.opacity(0.8)], startPoint: UnitPoint(x: 0.5, y: 0.35), endPoint: .bottom) }.ignoresSafeArea() }
        .askAfterGood(moments: loaves).sensoryFeedback(.success, trigger: loaves)
    }
}
