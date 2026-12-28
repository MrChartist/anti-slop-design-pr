import SwiftUI

// MARK: The part. Copy from here.

/// One gap in the sentence, and the question that fills it. Give it choices, or a prompt for free words.
nonisolated struct FormGap: Identifiable, Sendable { let id: String, lead: String, gap: String, question: String; var choices: [String] = [], prompt = "" }

/// A long form told as one sentence. Every answer drops into its place, what is still missing stands there in pale words, and any answer can be pressed to change it.
///
///     SentenceForm(gaps: [FormGap(id: "what", lead: "I would like to borrow ", gap: "a thing", question: "What do you need?", choices: ["the ladder"])],
///                  end: ".", answers: $answers, at: $at)
///
/// The pale words show how much is left, so no "step 3 of 9" is needed. Answers are links, so VoiceOver and a keyboard reach each one. `at` is the open question; nil when all are answered.
struct SentenceForm: View {
    let gaps: [FormGap]
    var end = "."
    var ink = Color.primary, colour = Color.accentColor
    @Binding var answers: [String: String]
    @Binding var at: String?
    @State private var free = ""
    @FocusState private var typing: Bool
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        VStack(alignment: .leading, spacing: 30) {
            Text(sentence).font(.largeTitle.bold()).tracking(-0.6).lineHeight(.multiple(factor: 1.06)).fixedSize(horizontal: false, vertical: true).contentTransition(.opacity)
                .environment(\.openURL, OpenURLAction { url in go(url.host() ?? ""); return .handled })
            if let open = gaps.first(where: { $0.id == at }) {
                question(open).id(open.id).transition(calm ? .opacity : .asymmetric(insertion: .move(edge: .bottom).combined(with: .opacity), removal: .offset(y: -36).combined(with: .opacity)))
            }
        }
        .sensoryFeedback(.selection, trigger: answers)
    }

    private var sentence: AttributedString {
        var all = AttributedString()
        for g in gaps {
            let answer = answers[g.id], pale = answer == nil && g.id != at
            var lead = AttributedString(g.lead); lead.foregroundColor = pale ? ink.opacity(0.38) : ink
            var word = AttributedString(answer ?? g.gap); word.link = URL(string: "gap://" + g.id); word.foregroundColor = answer != nil || g.id == at ? colour : ink.opacity(0.38)
            if g.id == at { word.backgroundColor = colour.opacity(0.16) }
            all += lead + word
        }
        var last = AttributedString(end); last.foregroundColor = ink; return all + last
    }

    private func question(_ g: FormGap) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(g.question).font(.title3.weight(.semibold)).fixedSize(horizontal: false, vertical: true).accessibilityAddTraits(.isHeader)
            if g.choices.isEmpty {
                HStack(alignment: .firstTextBaseline, spacing: 12) {
                    TextField(g.question, text: $free, prompt: Text(g.prompt), axis: .vertical).font(.title3).lineLimit(1...3).focused($typing).submitLabel(.done).frame(minHeight: 48).onSubmit { fill(g, free) }
                    Button("Put it in", systemImage: "arrow.up") { fill(g, free) }.labelStyle(.iconOnly).buttonStyle(.glass).buttonBorderShape(.circle).controlSize(.large).disabled(free.trimmingCharacters(in: .whitespaces).isEmpty)
                }
                .overlay(alignment: .bottom) { Rectangle().fill(.primary.opacity(0.3)).frame(height: 1).offset(y: 6) }
                .task { free = answers[g.id] ?? ""; try? await Task.sleep(for: .milliseconds(400)); typing = true }
            } else {
                ForEach(g.choices, id: \.self) { one in
                    Button { fill(g, one) } label: { HStack { Text(one).font(.title3); Spacer(); if answers[g.id] == one { Image(systemName: "checkmark").fontWeight(.semibold) } }.frame(maxWidth: .infinity, minHeight: 50).contentShape(.rect) }.buttonStyle(.plain).accessibilityAddTraits(answers[g.id] == one ? .isSelected : [])
                    if one != g.choices.last { Divider().overlay(Color.primary.opacity(0.2)) }
                }
            }
        }
    }

    private func go(_ id: String) { withAnimation(calm ? nil : .smooth(duration: 0.4)) { at = id } }
    private func fill(_ g: FormGap, _ text: String) {
        let clean = text.trimmingCharacters(in: .whitespacesAndNewlines); guard !clean.isEmpty else { return }
        typing = false; withAnimation(calm ? nil : .smooth(duration: 0.4)) { answers[g.id] = clean; at = gaps.first { answers[$0.id] == nil }?.id }
    }
}

// MARK: In use

/// Borrowing from the tool library. What was answered stays on the phone until it is sent or thrown away.
struct G6Demo: View {
    private static let gaps = [
        FormGap(id: "what", lead: "I would like to borrow ", gap: "a thing", question: "What do you need?", choices: ["the cargo bike", "the tall ladder", "the cider press", "a tent for four"]),
        FormGap(id: "from", lead: " from ", gap: "a day", question: "Which day will you fetch it?", choices: ["tomorrow", "Friday", "Saturday"]),
        FormGap(id: "long", lead: " for ", gap: "a while", question: "How long do you need it?", choices: ["one day", "the weekend", "a week"]),
        FormGap(id: "why", lead: ", to ", gap: "do something", question: "What is it for? The next person may have a tip.", prompt: "move a piano"),
        FormGap(id: "who", lead: ". Ring me on ", gap: "a number", question: "Which number can we ring?", prompt: "070 000 00 00")
    ]
    @State private var answers: [String: String] = [:]
    @State private var at: String? = "what"
    @State private var back = false
    @State private var sent = false
    @Environment(\.colorScheme) private var scheme

    var body: some View {
        let dark = scheme == .dark, red = dark ? Color(red: 1, green: 0.62, blue: 0.66) : Color(red: 0.62, green: 0.05, blue: 0.20), ink = dark ? Color(red: 1, green: 0.93, blue: 0.93) : Color(red: 0.26, green: 0.03, blue: 0.09)
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                if back { Text("You stopped here last time. Your answers waited on this phone.").font(.body.weight(.medium)).fixedSize(horizontal: false, vertical: true).transition(.opacity) }
                SentenceForm(gaps: G6Demo.gaps, ink: ink, colour: red, answers: $answers, at: $at)
                if at == nil {
                    VStack(alignment: .leading, spacing: 12) {
                        Text(sent ? "This was a sample. Nobody was asked, and nothing left your phone." : "Read it once more. Press any part to change it.").font(.title3).fixedSize(horizontal: false, vertical: true)
                        if !sent { Button { sent = true; UserDefaults.standard.removeObject(forKey: "G6.answers") } label: { Text("Ask for it").font(.headline).foregroundStyle(.white).frame(maxWidth: .infinity, minHeight: 34) }.buttonStyle(.glassProminent).tint(Color(red: 0.62, green: 0.05, blue: 0.2)).controlSize(.large) }
                    }
                    .transition(.opacity)
                }
            }
            .padding(24)
        }
        .background(dark ? Color(red: 0.20, green: 0.05, blue: 0.10) : Color(red: 1.0, green: 0.84, blue: 0.84)).tint(red).foregroundStyle(ink)
        .toolbar {
            if let before { Button("Back one question", systemImage: "chevron.up") { withAnimation(.smooth) { at = before } } }
            Button("Start again", systemImage: "arrow.counterclockwise") { withAnimation { answers = [:]; at = "what"; back = false; sent = false } }.disabled(answers.isEmpty)
        }
        .onChange(of: answers) { _, now in withAnimation { back = false }; if Ask.state == nil { UserDefaults.standard.set(now, forKey: "G6.answers") } }
        .task { open() }
    }

    private var before: String? {
        guard let i = G6Demo.gaps.firstIndex(where: { $0.id == at }) else { return nil }
        return i > 0 ? G6Demo.gaps[i - 1].id : nil
    }
    private func open() {
        let half = ["what": "the cargo bike", "from": "Saturday"], full = half.merging(["long": "one day", "why": "move a piano", "who": "070 000 00 00"]) { $1 }
        let kept = Ask.state == "saved" || Ask.state == "half" ? half : Ask.state == "done" ? full : Ask.state == nil ? UserDefaults.standard.dictionary(forKey: "G6.answers") as? [String: String] ?? [:] : [:]
        guard !kept.isEmpty else { return }
        answers = kept; at = G6Demo.gaps.first { kept[$0.id] == nil }?.id
        if Ask.state != "half" && Ask.state != "done" { Task { try? await Task.sleep(for: .milliseconds(60)); withAnimation { back = true } } }
    }
}
