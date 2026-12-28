import SwiftUI

/// Write, fold, stamp, post. Each step is done to the paper itself.
struct WriteView: View {
    let to: Pal
    @Environment(Desk.self) private var desk
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceMotion) private var calm
    @AppStorage("draft") private var draft = ""
    @State private var text = ""
    @State private var paper = Paper.blue
    @State private var stamp = Launch.screen == "seal" ? "poppies" : ""
    @State private var fold = Launch.screen == "fold" ? 0.62 : Launch.screen == "seal" ? 1.0 : 0
    @State private var choose = Launch.screen == "paper"
    @State private var gone = false
    @FocusState private var typing: Bool

    var body: some View {
        NavigationStack {
            GeometryReader { space in
                ZStack {
                    Color.desk.ignoresSafeArea()
                    if fold < 1 { page(space.size).transition(.opacity) } else { envelope.transition(calm ? .opacity : .scale(scale: 0.9).combined(with: .opacity)) }
                }
            }
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button(fold == 1 ? "Take it out again" : "Close", systemImage: fold == 1 ? "arrow.uturn.backward" : "xmark") { if fold == 1 { withAnimation(calm ? nil : .smooth) { fold = 0 } } else { draft = text; dismiss() } } }
                ToolbarItem(placement: .principal) { Text("To \(to.id)").font(.system(.headline, design: .serif)) }
                if fold < 1 {
                    ToolbarItem(placement: .topBarTrailing) { Button("Paper", systemImage: "doc") { typing = false; choose = true } }
                    ToolbarItem(placement: .confirmationAction) { Button("Fold it", systemImage: "arrow.down.to.line") { typing = false; withAnimation(calm ? nil : .smooth(duration: 0.8)) { fold = 1 } }.disabled(bare) }
                }
            }
            .toolbarTitleDisplayMode(.inline)
            .sheet(isPresented: $choose) { papers }
        }
        .sensoryFeedback(.impact(weight: .medium), trigger: fold == 1).sensoryFeedback(.impact(flexibility: .rigid), trigger: stamp).sensoryFeedback(.success, trigger: gone)
        .onAppear { text = Launch.screen == nil ? draft : "You asked what I do all day.\n\nIn the mornings I walk to the harbour and count the boats that came in. Yesterday there were nine, and a dog in charge of one of them."; typing = Launch.screen == nil }
    }

    private var bare: Bool { text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    /// Three panels of one sheet. The lower folds up over the middle, then the upper comes down over both.
    private func page(_ size: CGSize) -> some View {
        let w = size.width - 40, h = min(size.height - 24, 640), part = h / 3, a = min(1, fold * 2), b = max(0, fold * 2 - 1)
        return ZStack {
            if fold == 0 {
                TextEditor(text: $text).focused($typing).font(.system(.title3, design: .serif)).lineSpacing(8).scrollContentBackground(.hidden).foregroundStyle(paper.pen).tint(paper.pen).padding(.horizontal, 20).padding(.top, 22).padding(.bottom, 12)
                    .background { Sheet(paper: paper) }.frame(width: w, height: h).clipShape(.rect(cornerRadius: 3)).shadow(color: .black.opacity(0.22), radius: 16, y: 10)
                    .overlay(alignment: .bottom) { if !bare, !typing { Text("Push up from here to fold").font(.footnote).foregroundStyle(paper.pen.opacity(0.65)).frame(maxWidth: .infinity, minHeight: 60).contentShape(.rect).gesture(folding) } }
                    .environment(\.colorScheme, .light)
            } else {
                panel(1, w, h, part)
                panel(2, w, h, part).overlay { back.opacity(a > 0.5 ? 1 : 0) }.rotation3DEffect(.degrees(178 * a), axis: (1, 0, 0), anchor: .top, perspective: 0.35).offset(y: part)
                panel(0, w, h, part).overlay { back.opacity(b > 0.5 ? 1 : 0) }.rotation3DEffect(.degrees(-178 * b), axis: (1, 0, 0), anchor: .bottom, perspective: 0.35).offset(y: -part)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center).gesture(fold > 0 ? folding : nil)
    }

    private var back: some View { Rectangle().fill(paper.ground).overlay(Color.black.opacity(0.05)) }

    private func panel(_ i: Int, _ w: Double, _ h: Double, _ part: Double) -> some View {
        Text(text).font(.system(.title3, design: .serif)).lineSpacing(8).foregroundStyle(paper.pen).padding(.horizontal, 25).padding(.top, 30).frame(width: w, height: h, alignment: .topLeading).background { Sheet(paper: paper) }
            .offset(y: -part * Double(i)).frame(width: w, height: part, alignment: .top).clipped().overlay { Color.black.opacity(i == 1 ? 0 : 0.10 * sin(.pi * min(1, i == 2 ? fold * 2 : max(0, fold * 2 - 1)))) }.shadow(color: .black.opacity(0.14), radius: 8, y: 5)
    }

    private var folding: some Gesture {
        DragGesture(minimumDistance: 8).onChanged { fold = min(0.99, max(0.001, -$0.translation.height / 380)) }.onEnded { move in withAnimation(calm ? nil : .smooth(duration: 0.5)) { fold = -move.predictedEndTranslation.height > 200 ? 1 : 0 } }
    }

    private var envelope: some View {
        VStack(spacing: 30) {
            Spacer()
            Envelope(letter: Letter(from: Letter.me, to: to.id, text: text, paper: paper, stamp: stamp.isEmpty ? "bread" : stamp, posted: currentTime()), marked: gone).overlay(alignment: .topTrailing) { if stamp.isEmpty { RoundedRectangle(cornerRadius: 2).fill(paper.ground).frame(width: 70, height: 88).padding(12) } }
                .padding(.horizontal, 24).offset(y: gone && !calm ? -700 : 0).opacity(gone && calm ? 0 : 1)
            Spacer()
            if !gone {
                Text(stamp.isEmpty ? "Choose a stamp" : "It will be there \(Letter(from: "", to: "", text: "", paper: .plain, stamp: "", posted: currentTime()).arrives.formatted(.dateTime.weekday(.wide))) morning").font(.system(.title2, design: .serif)).contentTransition(.opacity)
                ScrollView(.horizontal) { HStack(spacing: 16) { ForEach(Desk.stamps, id: \.self) { s in Button { withAnimation(calm ? nil : .snappy) { stamp = s } } label: { Stamp(name: s, wide: 66).scaleEffect(stamp == s ? 1.12 : 1).opacity(stamp.isEmpty || stamp == s ? 1 : 0.55) }.buttonStyle(.plain).accessibilityLabel("Stamp with \(s)").accessibilityAddTraits(stamp == s ? .isSelected : []) } }.padding(.horizontal, 24).padding(.vertical, 10) }.scrollIndicators(.hidden)
                Button(action: post) { Text("Post it").frame(maxWidth: .infinity) }.buttonStyle(.glassProminent).tint(.seal).controlSize(.large).padding(.horizontal, 24).disabled(stamp.isEmpty)
            }
        }
        .padding(.bottom, 12)
    }

    private func post() {
        withAnimation(calm ? .easeOut(duration: 0.2) : .easeIn(duration: 0.55).delay(0.25)) { gone = true }
        Task { try? await Task.sleep(for: .seconds(0.95)); desk.letters.insert(Letter(from: Letter.me, to: to.id, text: text, paper: paper, stamp: stamp, posted: currentTime()), at: 0); draft = ""; dismiss() }
    }

    private var papers: some View {
        ScrollView(.horizontal) {
            HStack(spacing: 18) {
                ForEach(Paper.allCases) { p in
                    Button { withAnimation(calm ? nil : .smooth) { paper = p } } label: { VStack(spacing: 12) { Sheet(paper: p, line: 15).frame(width: 104, height: 144).clipShape(.rect(cornerRadius: 3)).shadow(color: .black.opacity(0.25), radius: 7, y: 4).offset(y: paper == p ? -8 : 0); Text(p.rawValue).font(.subheadline.weight(paper == p ? .bold : .regular)) } }.buttonStyle(.plain).accessibilityAddTraits(paper == p ? .isSelected : [])
                }
            }
            .padding(.horizontal, 24).padding(.top, 34)
        }
        .scrollIndicators(.hidden).presentationDetents([.height(250)]).presentationBackgroundInteraction(.enabled)
    }
}
