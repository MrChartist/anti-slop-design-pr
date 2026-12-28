import SwiftUI
import VisionKit

// MARK: The part. Copy from here.

/// What the first figures of a card already tell: how the number is grouped and where its safety code stands. Put your own artwork beside it.
nonisolated struct CardKind: Equatable {
    let starts: [String], groups: [Int], codeLength: Int, symbol: String, says: String
    static let all = [
        CardKind(starts: ["34", "37"], groups: [4, 6, 5], codeLength: 4, symbol: "triangle", says: "15 figures, safety code on the front"),
        CardKind(starts: ["4"], groups: [4, 4, 4, 4], codeLength: 3, symbol: "circle", says: "16 figures, safety code on the back"),
        CardKind(starts: ["5", "2"], groups: [4, 4, 4, 4], codeLength: 3, symbol: "square", says: "16 figures, safety code on the back")
    ]
    static func of(_ number: String) -> CardKind? { all.first { $0.starts.contains { number.hasPrefix($0) } } }
    var length: Int { groups.reduce(0, +) }

    static func spaced(_ text: String) -> String {
        let clean = Array(text.filter(\.isNumber)), groups = of(String(clean))?.groups ?? [4, 4, 4, 4]; var out: [String] = [], at = 0
        for n in groups where at < clean.count { out.append(String(clean[at..<min(clean.count, at + n)])); at += n }
        return out.joined(separator: " ")
    }
    /// The sum every card number has to come out right in. It finds one wrong or two swapped figures.
    static func adds(_ text: String) -> Bool {
        let figures = text.compactMap(\.wholeNumberValue)
        return figures.reversed().enumerated().reduce(0) { sum, one in let d = one.element * (one.offset % 2 == 1 ? 2 : 1); return sum + (d > 9 ? d - 9 : d) } % 10 == 0
    }
}

/// A card one types straight onto. The figures stand where they stand on the real one, and the card turns over for the code on its back.
///
///     CardFields(number: $number, until: $until, code: $code)
///     CardReader { number in self.number = CardKind.spaced(number) }      // the camera, if this phone can read text
///
/// The fields carry the system's card content types, so the keyboard can fill them. VoiceOver reads three fields and hears a wrong number in words.
struct CardFields: View {
    @Binding var number: String
    @Binding var until: String
    @Binding var code: String
    var colour = Color(red: 0.80, green: 0.22, blue: 0.13)
    @State private var turned = false
    @FocusState private var at: Place?
    @Environment(\.accessibilityReduceMotion) private var calm
    nonisolated enum Place { case number, until, code }

    private var kind: CardKind? { CardKind.of(number) }
    private var figures: Int { number.filter(\.isNumber).count }
    private var wrong: Bool { figures == kind?.length && !CardKind.adds(number) }

    var body: some View {
        let onFront = kind?.codeLength == 4
        VStack(alignment: .leading, spacing: 14) {
            CardTurn(turn: turned ? 180 : 0, front: side { front(onFront) }.accessibilityHidden(turned), back: side { back }.accessibilityHidden(!turned))
            HStack(alignment: .firstTextBaseline) {
                Text(wrong ? "One figure is not right. Compare it with the card" : kind?.says ?? "The first figures tell what kind it is").font(.subheadline.weight(wrong ? .semibold : .regular)).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                Spacer()
                if !onFront { Button(turned ? "Front" : "Back", systemImage: "arrow.trianglehead.2.clockwise.rotate.90") { turn(!turned) }.labelStyle(.titleAndIcon).font(.subheadline.weight(.semibold)).frame(minHeight: 44) }
            }
        }
        .sensoryFeedback(.warning, trigger: wrong) { $1 }.sensoryFeedback(.selection, trigger: kind)
        .onChange(of: number) { _, now in let neat = CardKind.spaced(now); if neat != now { number = neat }; if figures == kind?.length, !wrong, at == .number { at = .until } }
        .onChange(of: until) { old, now in
            let clean = String(now.filter(\.isNumber).prefix(4)), neat = clean.count > 2 ? "\(clean.prefix(2)) / \(clean.dropFirst(2))" : clean; if neat != now { until = neat }
            if clean.count == 4, old.count < neat.count, at == .until { if onFront { at = .code } else { turn(true) } }
        }
        .onChange(of: code) { _, now in let clean = String(now.filter(\.isNumber).prefix(kind?.codeLength ?? 3)); if clean != now { code = clean } }
    }

    private func turn(_ over: Bool) { withAnimation(calm ? nil : .spring(duration: 0.6, bounce: 0.18)) { turned = over }; Task { try? await Task.sleep(for: .milliseconds(300)); at = over ? .code : .number } }

    private func side(@ViewBuilder _ inside: () -> some View) -> some View {
        inside().padding(20).frame(maxWidth: .infinity, minHeight: 212).foregroundStyle(.white).tint(.white)
            .background { ZStack { colour; Circle().fill(.black.opacity(0.13)).frame(width: 330).offset(x: 150, y: 90) } }.clipShape(.rect(cornerRadius: 20)).environment(\.colorScheme, .dark).dynamicTypeSize(...DynamicTypeSize.accessibility1)
    }

    private func front(_ codeHere: Bool) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack { Image(systemName: "wave.3.right").font(.title2.weight(.medium)); Spacer(); Image(systemName: kind.map { $0.symbol + ".fill" } ?? "circle.dotted").font(.title).contentTransition(.symbolEffect(.replace)) }.accessibilityHidden(true)
            Spacer(minLength: 18)
            TextField("Card number", text: $number, prompt: Text("0000 0000 0000 0000").foregroundStyle(.white.opacity(0.42))).textContentType(.creditCardNumber).keyboardType(.numberPad).focused($at, equals: .number)
                .font(.title2.weight(.semibold)).monospacedDigit().minimumScaleFactor(0.6).frame(minHeight: 44)
            HStack(spacing: 20) {
                small("Good until", "MM / YY", $until, .until).textContentType(.creditCardExpiration)
                if codeHere { small("Safety code", "0000", $code, .code).textContentType(.creditCardSecurityCode) }
            }
        }
    }

    private var back: some View {
        VStack(alignment: .trailing, spacing: 18) {
            Rectangle().fill(.black.opacity(0.62)).frame(height: 42).padding(.horizontal, -20)
            HStack(spacing: 14) {
                Text("The last three figures").font(.subheadline).fixedSize(horizontal: false, vertical: true); Spacer()
                TextField("Safety code", text: $code, prompt: Text("000").foregroundStyle(.black.opacity(0.4))).textContentType(.creditCardSecurityCode).keyboardType(.numberPad).focused($at, equals: .code)
                    .font(.title2.weight(.semibold)).monospacedDigit().multilineTextAlignment(.center).foregroundStyle(.black).tint(.black).frame(width: 92).frame(minHeight: 48).background(.white, in: .rect(cornerRadius: 8))
            }
            Spacer(minLength: 0)
        }
    }

    private func small(_ name: String, _ sample: String, _ text: Binding<String>, _ place: Place) -> some View {
        VStack(alignment: .leading, spacing: 0) { Text(name).font(.caption).accessibilityHidden(true); TextField(name, text: text, prompt: Text(sample).foregroundStyle(.white.opacity(0.42))).keyboardType(.numberPad).focused($at, equals: place).font(.body.weight(.semibold)).monospacedDigit().frame(minHeight: 30) }.frame(maxWidth: 150, alignment: .leading)
    }
}

/// Two sides of one card. The side changes exactly when the card stands on its edge.
struct CardTurn<Front: View, Back: View>: View, Animatable {
    nonisolated var turn: Double
    let front: Front, back: Back
    nonisolated var animatableData: Double { get { turn } set { turn = newValue } }
    var body: some View {
        ZStack { front.opacity(turn < 90 ? 1 : 0); back.rotation3DEffect(.degrees(180), axis: (x: 0, y: 1, z: 0)).opacity(turn < 90 ? 0 : 1) }.rotation3DEffect(.degrees(turn), axis: (x: 0, y: 1, z: 0), perspective: 0.4)
    }
}

/// The camera, reading a card number. Show it only where `CardReader.works`; the app needs a sentence for "Privacy, Camera Usage Description".
struct CardReader: UIViewControllerRepresentable {
    let found: (String) -> Void
    static var works: Bool { Bundle.main.object(forInfoDictionaryKey: "NSCameraUsageDescription") != nil && DataScannerViewController.isSupported && DataScannerViewController.isAvailable }

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let eye = DataScannerViewController(recognizedDataTypes: [.text()], qualityLevel: .accurate, isHighlightingEnabled: true); eye.delegate = context.coordinator; try? eye.startScanning(); return eye
    }
    func updateUIViewController(_ eye: DataScannerViewController, context: Context) {}
    static func dismantleUIViewController(_ eye: DataScannerViewController, coordinator: Reading) { eye.stopScanning() }
    func makeCoordinator() -> Reading { Reading(found: found) }

    final class Reading: NSObject, DataScannerViewControllerDelegate {
        let found: (String) -> Void
        init(found: @escaping (String) -> Void) { self.found = found }
        func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) {
            for case .text(let line) in allItems { let figures = line.transcript.filter(\.isNumber); if let kind = CardKind.of(figures), figures.count == kind.length, CardKind.adds(figures) { found(figures); return } }
        }
    }
}

// MARK: In use

/// Two seats on a ferry. Nothing is charged, and the page says so before anybody types.
struct G4Demo: View {
    @State private var number = ["front": "3782 822463 1", "wrong": "4242 4242 4242 4224", "right": "4242 4242 4242 4242"][Ask.state ?? ""] ?? ""
    @State private var until = Ask.state == "right" ? "09 / 28" : ""
    @State private var code = ""
    @State private var scan = Ask.state == "scan"
    @State private var paid = false
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let kind = CardKind.of(number), ready = number.filter(\.isNumber).count == kind?.length && CardKind.adds(number) && until.count == 7 && code.count == kind?.codeLength
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Two seats on the morning ferry").font(.largeTitle.bold()).tracking(-0.6).fixedSize(horizontal: false, vertical: true)
                    Text("\(38.0.formatted(.currency(code: "EUR"))), paid when the boat leaves.").font(.title3)
                }
                CardFields(number: $number, until: $until, code: $code)
                Text("This is a sample. Nothing is charged, kept or sent, so please do not type a real card. 4242 4242 4242 4242 is a number for trying.").font(.subheadline).fixedSize(horizontal: false, vertical: true)
                Button { paid = true } label: { Text(paid ? "Sample done, nothing was charged" : "Pay for two").font(.headline).frame(maxWidth: .infinity, minHeight: 34) }.buttonStyle(.glassProminent).tint(Color(red: 0.68, green: 0.17, blue: 0.09)).controlSize(.large).disabled(!ready || paid)
            }
            .padding(24)
        }
        .background(scheme == .dark ? Color(red: 0.07, green: 0.10, blue: 0.13) : Color(red: 0.87, green: 0.90, blue: 0.92)).tint(scheme == .dark ? Color(red: 0.98, green: 0.62, blue: 0.50) : Color(red: 0.62, green: 0.15, blue: 0.08))
        .toolbar { Button("Read the card with the camera", systemImage: "camera.viewfinder") { scan = true } }
        .fullScreenCover(isPresented: $scan) { G4Scan { number = CardKind.spaced($0); scan = false } }
    }
}

/// The camera where there is one. Elsewhere a photograph stands in, and says so.
private struct G4Scan: View {
    let found: (String) -> Void
    @State private var read = 0
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        ZStack(alignment: .bottomLeading) {
            if CardReader.works && Ask.state == nil { CardReader(found: found).ignoresSafeArea() } else { sample }
            VStack(alignment: .leading, spacing: 6) {
                Text(read == 16 ? "Got it" : "Hold the card in the frame").font(.title.bold()).contentTransition(.opacity)
                Text(CardReader.works && Ask.state == nil ? "The picture stays on this phone." : "A sample picture. The camera is not in use.").font(.body)
                Button("Type it instead") { dismiss() }.buttonStyle(.glass).controlSize(.large).padding(.top, 8)
            }
            .foregroundStyle(.white).padding(24)
        }
        .environment(\.colorScheme, .dark).sensoryFeedback(.success, trigger: read) { $1 == 16 }
        .task { guard Ask.state == nil, !CardReader.works else { read = 11; return }; for n in 1...16 { try? await Task.sleep(for: .milliseconds(n == 1 ? 900 : 70)); read = n }; try? await Task.sleep(for: .milliseconds(600)); if !Task.isCancelled { found("4242424242424242") } }
    }

    private var sample: some View {
        ZStack {
            Color.black.overlay { Photo("bread.webp").scaledToFill() }.overlay(.black.opacity(0.35)).clipped().ignoresSafeArea()
            RoundedRectangle(cornerRadius: 18).fill(Color(red: 0.80, green: 0.22, blue: 0.13)).overlay(alignment: .leading) {
                HStack(spacing: 10) { ForEach(0..<4, id: \.self) { g in HStack(spacing: 1) { ForEach(0..<4, id: \.self) { i in let seen = g * 4 + i < read; Text(i % 2 == 0 ? "4" : "2").foregroundStyle(seen ? Color.black : Color.white).background(seen ? Color.white : Color.clear) } } } }.font(.title2.weight(.semibold)).monospacedDigit().padding(.leading, 20).offset(y: 14)
            }
            .aspectRatio(1.586, contentMode: .fit).padding(.horizontal, 32).rotationEffect(.degrees(-3)).dynamicTypeSize(.large)
            RoundedRectangle(cornerRadius: 26).stroke(.white, style: StrokeStyle(lineWidth: 3, lineCap: .round, dash: [46, 60])).aspectRatio(1.5, contentMode: .fit).padding(.horizontal, 16)
        }
        .animation(calm ? nil : .snappy(duration: 0.15), value: read).accessibilityElement().accessibilityLabel("A sample card on a table")
    }
}
