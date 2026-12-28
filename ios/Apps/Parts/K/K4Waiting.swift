import SwiftUI

// MARK: The part. Copy from here.

/// Shows nothing for the first moment, because a flash of "loading" makes a quick thing feel slow. After that it shows a quiet sign, and after some seconds it says what is taking so long.
///
///     content.waiting(isLoading, for: "Asking the ferry office")
struct PatientWait: ViewModifier {
    let on: Bool, words: String
    @State private var stage = 0
    func body(content: Content) -> some View {
        content.opacity(stage > 0 ? 0.35 : 1).overlay { if stage > 0 { VStack(spacing: 12) { ProgressView().controlSize(.large); if stage > 1 { Text(words).font(.headline).multilineTextAlignment(.center) } }.padding(22).transition(.opacity) } }.animation(.smooth, value: stage)
            .task(id: on) { stage = 0; guard on else { return }; try? await Task.sleep(for: .milliseconds(600)); guard !Task.isCancelled else { return }; stage = 1; try? await Task.sleep(for: .seconds(3)); guard !Task.isCancelled else { return }; stage = 2 }
    }
}
extension View { func waiting(_ on: Bool, for words: String) -> some View { modifier(PatientWait(on: on, words: words)) } }

/// Minutes of waiting, shown as the thing itself arriving: the map comes in tile by tile, from the middle outwards.
struct TileArrival: View, Animatable {
    nonisolated var share: Double
    nonisolated var animatableData: Double { get { share } set { share = newValue } }
    var body: some View {
        Canvas { space, size in
            let n = 9, m = 11, w = size.width / Double(n), h = size.height / Double(m)
            for y in 0..<m { for x in 0..<n {
                let dx = Double(x) - 4, dy = Double(y) - 5, order = (hypot(dx, dy) + 0.6 * abs(sin(Double(x * 7 + y * 13)))) / 7.0, there = max(0, min(1, (share * 1.12 - order) * 9))
                if there < 1 { space.fill(Path(CGRect(x: Double(x) * w, y: Double(y) * h, width: w + 0.5, height: h + 0.5)), with: .color(Color(.secondarySystemBackground).opacity(1 - there))) }
            } }
        }
        .accessibilityHidden(true)
    }
}

// MARK: In use

struct K4Demo: View {
    @State private var got = Ask.state == "done" ? 1.0 : Ask.state == nil ? 0.42 : 0.42
    @State private var asking = Ask.state == "seconds"
    @State private var run: Task<Void, Never>?
    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Color.clear.background { Photo("high.webp").scaledToFill() }.overlay { TileArrival(share: got) }.clipShape(.rect(cornerRadius: 28, style: .continuous)).waiting(asking, for: "Looking for a newer map")
            VStack(alignment: .leading, spacing: 4) {
                Text(got < 1 ? "The hills are coming" : "The hills are on your phone").font(.title.bold()).contentTransition(.opacity)
                Text(got < 1 ? "\(Int(180 * got)) of 180 MB. About \(max(1, Int((1 - got) * 5))) minutes on this line. You can lock the phone, it goes on." : "They work without signal now.").font(.title3).foregroundStyle(.secondary).monospacedDigit().contentTransition(.numericText()).fixedSize(horizontal: false, vertical: true)
            }
            HStack(spacing: 12) {
                if got < 1 { Button(run == nil ? "Go on" : "Wait with it", systemImage: run == nil ? "arrow.down" : "pause") { if run == nil { load() } else { run?.cancel(); run = nil } }.contentTransition(.symbolEffect(.replace)) }
                Button("Look for a newer one") { asking = true; Task { try? await Task.sleep(for: .seconds(6)); asking = false } }.disabled(asking)
            }
            .buttonStyle(.glass).controlSize(.large)
        }
        .padding(20).navigationTitle("Map for the hut trip").toolbarTitleDisplayMode(.inline).sensoryFeedback(.success, trigger: got >= 1) { $1 }.onDisappear { run?.cancel() }
    }
    private func load() { run = Task { while got < 1, !Task.isCancelled { try? await Task.sleep(for: .milliseconds(120)); withAnimation(.linear(duration: 0.12)) { got = min(1, got + 0.008) } }; run = nil } }
}
