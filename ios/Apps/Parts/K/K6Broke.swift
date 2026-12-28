import SwiftUI

// MARK: The part. Copy from here.

/// A fault in three short lines: what happened, what is safe, what to do now. What the makers need stands behind a fold, ready to be sent.
struct FaultPage<Picture: View>: View {
    let what: String, safe: String, now: String, details: String
    let again: () async -> Bool
    @ViewBuilder let picture: Picture
    @State private var trying = false
    @State private var tries = 0

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                picture.frame(maxWidth: .infinity)
                Text(what).font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
                Text(safe).font(.title3).fixedSize(horizontal: false, vertical: true)
                if tries > 1 { Text("Still not. It is us, not you. Come back in an hour, or write to us.").font(.title3.weight(.semibold)).fixedSize(horizontal: false, vertical: true) }
                DisclosureGroup("For the people who repair it") { Text(details).font(.system(.footnote, design: .monospaced)).textSelection(.enabled).frame(maxWidth: .infinity, alignment: .leading).padding(.top, 8); ShareLink("Send this", item: details).padding(.top, 6) }.padding(.top, 8)
            }
            .padding(24)
        }
        .safeAreaBar(edge: .bottom) { Button { trying = true; Task { let ok = await again(); trying = false; if !ok { tries += 1 } } } label: { ZStack { Text(now).opacity(trying ? 0 : 1); if trying { ProgressView() } }.frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).controlSize(.extraLarge).disabled(trying).padding(.horizontal, 24).padding(.bottom, 8) }
        .sensoryFeedback(.error, trigger: tries)
    }
}

// MARK: In use

struct K6Demo: View {
    var body: some View {
        FaultPage(what: "Your photographs did not come through", safe: "All 14 are still on this phone. Nothing is lost, they just have not left yet.", now: "Send them again", details: "Upload stopped after 3 of 14\nCode 507, no room on our side\n\(currentTime().formatted(date: .abbreviated, time: .standard))\nVersion 1.0", again: { try? await Task.sleep(for: .seconds(1.6)); return false }) {
            K6Stack().frame(height: 290)
        }
        .navigationTitle("Album").toolbarTitleDisplayMode(.inline).tint(Color(red: 0.12, green: 0.38, blue: 0.62))
    }
}

/// The pictures themselves, waiting: three are through, the rest lie in a pile.
private struct K6Stack: View {
    private let files = ["poppies.webp", "shore.webp", "jelly.webp", "saturn.webp"]
    var body: some View { ZStack { ForEach(Array(files.enumerated()), id: \.offset) { i, f in Photo(f).scaledToFill().frame(width: 156, height: 208).clipped().overlay { Rectangle().stroke(.white, lineWidth: 7) }.shadow(color: .black.opacity(0.22), radius: 5, y: 3).rotationEffect(.degrees([-14, 9, -4, 3][i])).offset(x: [-58, 62, -12, 22][i], y: [12, 6, -14, 10][i]) } }.accessibilityHidden(true) }
}
