import SwiftUI
import PhotosUI
import Vision

/// A picture first. The phone guesses what it is, and says that it is a guess.
struct AddView: View {
    @Environment(Garden.self) private var garden
    @Environment(\.dismiss) private var dismiss
    @State private var picked: PhotosPickerItem?
    @State private var data: Data?
    @State private var guess: String?
    @State private var name = ""
    @State private var light = "Beside the window"
    @State private var thirst = 7.0

    var body: some View {
        let data = data
        NavigationStack {
            Form {
                Section {
                    PhotosPicker(selection: $picked, matching: .images) {
                        Group { if let data, let image = UIImage(data: data) { Color.clear.background { Image(uiImage: image).resizable().scaledToFill() }.clipped() } else { Label("Choose its picture", systemImage: "camera").font(.headline).frame(maxWidth: .infinity, maxHeight: .infinity) } }.frame(height: 250)
                    }
                    .listRowInsets(EdgeInsets())
                } footer: { if let guess { Text("Looks like: \(guess). That is only a guess.") } }
                Section { TextField("What do you call it?", text: $name); Picker("It stands", selection: $light) { ForEach(["In the window", "Beside the window", "Away from the window"], id: \.self) { Text($0) } } }
                Section { VStack(alignment: .leading) { Text("Water every \(Int(thirst)) days").contentTransition(.numericText()); Slider(value: $thirst.animation(.snappy), in: 2...30, step: 1) { Text("Days between waterings") } minimumValueLabel: { Text("Fern") } maximumValueLabel: { Text("Cactus") } } } footer: { Text("In winter Green waits longer by itself.") }
            }
            .navigationTitle("A new plant").toolbarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Close", systemImage: "xmark", role: .cancel) { dismiss() } }
                ToolbarItem(placement: .confirmationAction) { Button("Add it", systemImage: "checkmark", role: .confirm) { garden.plants.append(Plant(id: UUID().uuidString, name: name, kind: guess ?? "Plant", room: "at home", every: Int(thirst), water: "Slowly, all round the pot", light: light, given: [currentTime()], photo: data)); dismiss() }.disabled(name.trimmingCharacters(in: .whitespaces).isEmpty) }
            }
            .onChange(of: picked) { load() }
        }
    }

    private func load() {
        guard let picked else { return }
        Task {
            guard let raw = try? await picked.loadTransferable(type: Data.self), let small = await UIImage(data: raw)?.byPreparingThumbnail(ofSize: CGSize(width: 1100, height: 1100)), let jpeg = small.jpegData(compressionQuality: 0.8) else { return }
            data = jpeg
            let seen = (try? await ClassifyImageRequest().perform(on: jpeg)) ?? []
            guess = seen.filter { $0.confidence > 0.3 && !["plant", "outdoor", "structure", "material", "foliage"].contains($0.identifier) }.prefix(2).map { $0.identifier.replacing("_", with: " ") }.formatted(.list(type: .or)); if guess?.isEmpty == true { guess = nil }
        }
    }
}

/// Everything somebody else has to know, as one message.
struct AwayView: View {
    @Environment(Garden.self) private var garden
    @State private var from = Calendar.current.startOfDay(for: currentTime()) + 2 * 86400
    @State private var to = Calendar.current.startOfDay(for: currentTime()) + 12 * 86400

    var body: some View {
        let jobs = work
        NavigationStack {
            List {
                Section { DatePicker("Gone from", selection: $from, in: currentTime()..., displayedComponents: .date); DatePicker("Back on", selection: $to, in: from..., displayedComponents: .date) }
                if jobs.isEmpty { Section { Text("Nobody has to come. They all last until you are back.").font(.title3.weight(.semibold)).padding(.vertical, 6) } } else {
                    Section("\(jobs.count) \(jobs.count == 1 ? "visit" : "visits") by somebody kind") { ForEach(jobs, id: \.day) { job in VStack(alignment: .leading, spacing: 4) { Text(job.day.formatted(.dateTime.weekday(.wide).day().month(.wide))).font(.headline); ForEach(job.plants) { p in Text("\(p.name): \(p.water.lowercasedFirst)").foregroundStyle(.secondary) } }.padding(.vertical, 4) } }
                    Section { ShareLink(item: jobs.map { job in "\(job.day.formatted(.dateTime.weekday(.wide).day().month(.wide)))\n" + job.plants.map { "  \($0.name), \($0.light.lowercasedFirst): \($0.water.lowercasedFirst)" }.joined(separator: "\n") }.joined(separator: "\n\n")) { Label("Send it to somebody", systemImage: "square.and.arrow.up") } } footer: { Text("Two plants that are thirsty within two days of each other share a visit.") }
                }
            }
            .navigationTitle("Away")
        }
    }

    private var work: [(day: Date, plants: [Plant])] {
        var days: [(day: Date, plants: [Plant])] = []
        let all = garden.plants.flatMap { p -> [(Date, Plant)] in var d = max(p.due(from), from), out: [(Date, Plant)] = []; while d < to { out.append((d, p)); d += Double(p.pause(d)) * 86400 }; return out }.sorted { $0.0 < $1.0 }
        for (d, p) in all { if let last = days.last, d.timeIntervalSince(last.day) <= 2 * 86400 { if !last.plants.contains(p) { days[days.count - 1].plants.append(p) } } else { days.append((d, [p])) } }
        return days
    }
}
