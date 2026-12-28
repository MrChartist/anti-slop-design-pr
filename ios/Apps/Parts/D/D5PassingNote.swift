import SwiftUI

// MARK: The part. Copy from here.

/// One thing to say. A passing note goes by itself, one that asks something waits for an answer.
nonisolated struct PassingNote: Equatable, Identifiable {
    let id = UUID()
    let text: String, symbol: String
    var action: String?
    var waits = false
}

extension View {
    /// Messages at the bottom, one at a time, on a single piece of glass that takes on the new words instead of piling up. What stays true, such as having no signal, is said once and then draws itself together into a small round sign beside them; a press opens it again.
    ///
    ///     .passingNotes($note, lasting: offline ? PassingNote(text: "No signal, kept on this phone", symbol: "wifi.slash") : nil) { undo() }
    ///
    /// Every note is read out by VoiceOver, and stays much longer while VoiceOver is on. A note can be flicked down. With reduced motion it fades.
    func passingNotes(_ note: Binding<PassingNote?>, lasting: PassingNote? = nil, seconds: Double = 4, act: @escaping () -> Void) -> some View { modifier(PassingNotes(note: note, lasting: lasting, seconds: seconds, act: act)) }
}

private struct PassingNotes: ViewModifier {
    @Binding var note: PassingNote?
    let lasting: PassingNote?, seconds: Double
    let act: () -> Void
    @State private var wide = true
    @State private var pull = 0.0
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.accessibilityVoiceOverEnabled) private var spoken

    init(note: Binding<PassingNote?>, lasting: PassingNote?, seconds: Double, act: @escaping () -> Void) { _note = note; self.lasting = lasting; self.seconds = seconds; self.act = act }

    func body(content: Content) -> some View {
        content.safeAreaInset(edge: .bottom, spacing: 0) {
            GlassEffectContainer(spacing: 8) {
                HStack(spacing: 8) {
                    if let lasting { still(lasting) }
                    if let note { passing(note) }
                }
            }
            .frame(maxWidth: 520).padding(.horizontal, 16).padding(.bottom, note == nil && lasting == nil ? 0 : 8)
            .animation(calm ? .easeOut(duration: 0.2) : .spring(duration: 0.45, bounce: 0.2), value: note).animation(calm ? .easeOut(duration: 0.2) : .smooth, value: lasting?.text).animation(calm ? nil : .smooth, value: wide)
        }
        .task(id: note?.id) { await stay() }
        .task(id: lasting?.text) { guard let lasting else { return }; wide = true; say(lasting.text); try? await Task.sleep(for: .seconds(seconds)); if !Task.isCancelled { wide = false } }
        .onChange(of: note) { _, now in if now != nil, lasting != nil { wide = false } }
    }

    private func stay() async {
        pull = 0
        guard let now = note else { return }
        say(now.text)
        guard !now.waits else { return }
        do { try await Task.sleep(for: .seconds(spoken ? 20 : now.action == nil ? seconds : seconds * 1.75)) } catch { return }
        if note?.id == now.id { note = nil }
    }
    private func say(_ words: String) { AccessibilityNotification.Announcement(words).post() }

    private func passing(_ n: PassingNote) -> some View {
        HStack(spacing: 10) {
            Image(systemName: n.symbol).font(.body.weight(.semibold)).contentTransition(.symbolEffect(.replace)).accessibilityHidden(true)
            Text(n.text).font(.subheadline.weight(.medium)).contentTransition(.opacity).fixedSize(horizontal: false, vertical: true).frame(maxWidth: .infinity, alignment: .leading)
            if let action = n.action { Button(action) { note = nil; act() }.font(.subheadline.weight(.bold)).padding(.horizontal, 6).frame(minHeight: 44).contentShape(.rect) }
            if n.waits { Button("Close", systemImage: "xmark") { note = nil }.labelStyle(.iconOnly).font(.footnote.weight(.bold)).frame(minWidth: 36, minHeight: 44).contentShape(.rect) }
        }
        .buttonStyle(.plain).padding(.leading, 18).padding(.trailing, n.action == nil && !n.waits ? 18 : 10).padding(.vertical, 6).frame(minHeight: 56)
        .glassEffect(.regular, in: .rect(cornerRadius: 28)).offset(y: pull).gesture(DragGesture().onChanged { pull = max(0, $0.translation.height) }.onEnded { if $0.predictedEndTranslation.height > 60 { note = nil } else { withAnimation(.snappy) { pull = 0 } } })
        .transition(calm ? .opacity : .move(edge: .bottom).combined(with: .opacity))
    }

    private func still(_ n: PassingNote) -> some View {
        Button { wide.toggle() } label: {
            HStack(spacing: 10) {
                Image(systemName: n.symbol).font(.body.weight(.semibold))
                if wide { Text(n.text).font(.subheadline.weight(.medium)).multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true).frame(maxWidth: note == nil ? .infinity : nil, alignment: .leading).transition(.opacity) }
            }
            .padding(.horizontal, wide ? 18 : 0).padding(.vertical, 6).frame(minWidth: 56, minHeight: 56).contentShape(.rect)
        }
        .buttonStyle(.plain).glassEffect(.regular.interactive(), in: .rect(cornerRadius: 28)).accessibilityLabel(n.text)
        .frame(maxWidth: note == nil ? .infinity : nil, alignment: .leading).transition(.opacity)
    }
}

// MARK: In use

nonisolated private struct D5Plant: Identifiable, Equatable { let id: String, floor: String, water: String }

/// The plants on the stairs of one house, watered by whoever is at home.
struct D5Demo: View {
    @State private var plants = D5Demo.all
    @State private var wet: Set<String> = []
    @State private var note: PassingNote?
    @State private var undo: () -> Void = {}
    @State private var offline = Ask.state == "offline"
    @State private var broken = false

    private static let all = [
        D5Plant(id: "Banana by the window", floor: "Second floor", water: "Two litres, it drinks a lot"), D5Plant(id: "Fern on the sill", floor: "Second floor", water: "A cup, and mist the leaves"),
        D5Plant(id: "Agave", floor: "First floor", water: "Nothing until March"), D5Plant(id: "Rubber plant", floor: "First floor", water: "Half a litre"), D5Plant(id: "The one without a name", floor: "By the letter boxes", water: "A cup, slowly"),
    ]

    var body: some View {
        List {
            Color.clear.frame(height: 250).pictureGround("banana.webp", alignment: .top).overlay(alignment: .top) { LinearGradient(colors: [.black.opacity(0.45), .clear], startPoint: .top, endPoint: .bottom).frame(height: 130) }.listRowInsets(EdgeInsets()).listRowSeparator(.hidden).accessibilityHidden(true)
            ForEach(plants) { p in
                Button { water(p) } label: {
                    HStack(spacing: 14) {
                        Image(systemName: wet.contains(p.id) ? "drop.fill" : "drop").font(.title3).foregroundStyle(.tint).contentTransition(.symbolEffect(.replace)).frame(width: 28)
                        VStack(alignment: .leading, spacing: 1) { Text(p.id).font(.headline); Text(wet.contains(p.id) ? "Watered just now" : "\(p.floor). \(p.water)").font(.subheadline).foregroundStyle(.secondary) }
                    }
                    .padding(.vertical, 4).contentShape(.rect)
                }
                .buttonStyle(.plain).accessibilityHint("Marks it as watered")
                .swipeActions { Button("Take off the list", systemImage: "trash", role: .destructive) { remove(p) } }
                .contextMenu { Button("Take off the list", systemImage: "trash", role: .destructive) { remove(p) } }
            }
        }
        .listStyle(.plain).scrollEdgeEffectHidden(true, for: .top).ignoresSafeArea(edges: .top).animation(.smooth, value: plants)
        .tint(Color(red: 0.02, green: 0.46, blue: 0.62)).toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar)
        .toolbar { ToolbarItem(placement: .topBarTrailing) { Menu("Try it", systemImage: "ellipsis") { Toggle("No signal", systemImage: "wifi.slash", isOn: $offline); Toggle("The next one fails", systemImage: "exclamationmark.triangle", isOn: $broken); Button("Start again", systemImage: "arrow.counterclockwise") { plants = D5Demo.all; wet = []; note = nil } } } }
        .passingNotes($note, lasting: offline ? PassingNote(text: "No signal. Everything is kept on this phone.", symbol: "wifi.slash") : nil, seconds: Ask.state == nil ? 4 : 600) { undo() }
        .sensoryFeedback(trigger: note) { _, now in now == nil ? nil : now?.waits == true ? .error : .success }
        .task { try? await Task.sleep(for: .milliseconds(400)); switch Ask.state { case "done": water(plants[0]); case "undo": remove(plants[4]); case "failed": broken = true; water(plants[1]); default: break } }
    }

    private func water(_ p: D5Plant) {
        if broken { broken = false; undo = { water(p) }; note = PassingNote(text: "That was not saved. The house list did not answer.", symbol: "exclamationmark.triangle.fill", action: "Try again", waits: true); return }
        if wet.contains(p.id) { wet.remove(p.id); note = nil } else { wet.insert(p.id); note = PassingNote(text: offline ? "\(p.id) is done, the others see it later" : "\(p.id) is done, the others can see it", symbol: "checkmark") }
    }
    private func remove(_ p: D5Plant) {
        guard let i = plants.firstIndex(of: p) else { return }
        plants.remove(at: i); undo = { withAnimation(.smooth) { plants.insert(p, at: min(i, plants.count)) } }
        note = PassingNote(text: "\(p.id) is off the list", symbol: "trash", action: "Put back")
    }
}
