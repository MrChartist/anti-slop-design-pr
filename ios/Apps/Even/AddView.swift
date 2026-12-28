import SwiftUI
import PhotosUI
import Vision

/// One line, as one would say it. What was understood stands below while it is typed or spoken.
struct AddView: View {
    @Environment(Book.self) private var book
    @Environment(\.dismiss) private var dismiss
    @State private var text = ["add": "Dinner 48 with Sam and Noor", "receipt": "Hardware shop 63.80 with Leo"][Launch.screen ?? ""] ?? ""
    @State private var picture: PhotosPickerItem?
    @State private var reading = false
    @State private var trouble: String?
    @FocusState private var typing: Bool

    var body: some View {
        let heard = Heard(text, names: Book.all.map(\.id))
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    TextField("Dinner 48 with Sam and Noor", text: $text, axis: .vertical).font(.largeTitle.weight(.semibold)).focused($typing).submitLabel(.done)
                    if !text.isEmpty { understood(heard) } else { Text("Use the microphone on the keyboard if you like. It works spoken too.").foregroundStyle(.secondary) }
                    if let trouble { Text(trouble).foregroundStyle(.red) }
                    ViewThatFits(in: .horizontal) { HStack(spacing: 10) { chips(heard) }.fixedSize(); VStack(alignment: .leading, spacing: 10) { chips(heard) } }
                    PhotosPicker(selection: $picture, matching: .images) { Label(reading ? "Reading the receipt" : "Read it from a photograph of the receipt", systemImage: "text.viewfinder").multilineTextAlignment(.leading).frame(minHeight: 44) }.disabled(reading)
                }
                .padding(.horizontal, 24).frame(maxWidth: .infinity, alignment: .leading)
            }
            .navigationTitle("What was paid?").toolbarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Write it down", systemImage: "checkmark", role: .confirm) { book.paid.insert(Paid(what: heard.what.isEmpty ? "Something" : heard.what, cents: heard.cents, by: heard.by, with: heard.with, on: currentTime()), at: 0); dismiss() }.disabled(!heard.ready) }
            }
            .onChange(of: picture) { read() }
        }
        .onAppear { typing = Launch.screen == nil }
        .presentationDetents([.large])
    }

    @ViewBuilder private func chips(_ heard: Heard) -> some View {
        ForEach(Book.all) { f in
            let on = heard.with.contains(f.id)
            Button(f.id) { if on { text = text.replacing(try! Regex("(?i)( and| with|,)? *\\b\(f.id)\\b"), with: "") } else { text += text.lowercased().contains(" with ") ? " and \(f.id)" : " with \(f.id)" } }
                .buttonStyle(.bordered).buttonBorderShape(.capsule).controlSize(.large).tint(on ? f.ink : .primary).accessibilityAddTraits(on ? .isSelected : [])
        }
    }

    private func understood(_ h: Heard) -> some View {
        let others = h.with.filter { $0 != h.by }, p = Paid(what: h.what, cents: h.cents, by: h.by, with: h.with, on: .now), each = others.first.map(p.part) ?? 0
        return VStack(alignment: .leading, spacing: 4) {
            if !h.ready { Text(h.cents == 0 ? "How much was it?" : "Who else had a part of it?").font(.title3) } else {
                Text("\(listed(others.map { $0 == Book.me ? "You" : $0 })) \(others.count == 1 && others[0] != Book.me ? "owes" : others.count == 1 ? "owe" : "each owe") \(h.by == Book.me ? "you" : h.by) \(money(each))").font(.title3.weight(.semibold)).contentTransition(.numericText())
                Text("\(h.what.isEmpty ? "Something" : h.what), \(money(h.cents)), \(h.with.count) equal parts").foregroundStyle(.secondary)
            }
        }
        .animation(.snappy, value: h).accessibilityElement(children: .combine)
    }

    /// The largest sum on the paper is nearly always the one that was paid. It can be changed in the line above.
    private func read() {
        guard let picture else { return }
        reading = true; trouble = nil
        Task {
            defer { reading = false; self.picture = nil }
            guard let data = try? await picture.loadTransferable(type: Data.self), let lines = try? await RecognizeTextRequest().perform(on: data).compactMap({ $0.topCandidates(1).first?.string }) else { trouble = "That picture could not be read."; return }
            let sums = lines.flatMap { $0.matches(of: /(\d{1,5})[.,](\d{2})\b/).compactMap { Double("\($0.1).\($0.2)") } }
            guard let most = sums.max() else { trouble = "No sum found on it. Write it yourself?"; return }
            let shop = lines.first { $0.count > 3 && $0.rangeOfCharacter(from: .decimalDigits) == nil } ?? "Receipt"
            text = "\(shop.capitalized) \(most.formatted(.number.precision(.fractionLength(2)).locale(Locale(identifier: "en_US")).grouping(.never))) with "
        }
    }
}
