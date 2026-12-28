import SwiftUI
import UserNotifications

// MARK: The part. Copy from here.

/// Notifications in three weights: one that may ring, one that waits quietly, and a pair that lies in one stack. Each says everything in its first line.
///
///     try await News.allow()
///     try await News.send("Your bread is ready to bake", "It has doubled. The oven needs 40 minutes first.", picture: url, actions: true)
@MainActor enum News {
    static func allow() async -> Bool {
        let later = UNNotificationAction(identifier: "later", title: "In ten minutes", options: [], icon: UNNotificationActionIcon(systemImageName: "clock")), oven = UNNotificationAction(identifier: "oven", title: "The oven is on", options: [], icon: UNNotificationActionIcon(systemImageName: "flame"))
        UNUserNotificationCenter.current().setNotificationCategories([UNNotificationCategory(identifier: "dough", actions: [oven, later], intentIdentifiers: [])])
        return (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) ?? false
    }
    static func send(_ title: String, _ words: String, picture: URL? = nil, actions: Bool = false, quiet: Bool = false, stack: String = "bread", after: Double = 5) async throws {
        let n = UNMutableNotificationContent(); n.title = title; n.body = words; n.threadIdentifier = stack; n.interruptionLevel = quiet ? .passive : .active; n.sound = quiet ? nil : .default; if actions { n.categoryIdentifier = "dough" }
        // the system moves the file away, so it gets a copy
        if let picture { let copy = FileManager.default.temporaryDirectory.appending(path: UUID().uuidString + "." + picture.pathExtension); try FileManager.default.copyItem(at: picture, to: copy); n.attachments = [try UNNotificationAttachment(identifier: "picture", url: copy)] }
        try await UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: UUID().uuidString, content: n, trigger: UNTimeIntervalNotificationTrigger(timeInterval: after, repeats: false)))
    }
}

// MARK: In use

struct I6Demo: View {
    @State private var said = ""
    @State private var refused = false
    var body: some View {
        List {
            Section { look("Your bread is ready to bake", "It has doubled. The oven needs 40 minutes first.", "now", picture: true) } footer: { Text("Held down, it offers: The oven is on, In ten minutes.") }
            Section { look("Saturday’s dough needs flour", "You used the last of the rye on Thursday.", "8:10", picture: false) } footer: { Text("Quiet. It waits in the list and does not ring.") }
            Section {
                Button("Send the one with a picture") { go { try await News.send("Your bread is ready to bake", "It has doubled. The oven needs 40 minutes first.", picture: I6Demo.jpeg(), actions: true) } }
                Button("Send the quiet one") { go { try await News.send("Saturday’s dough needs flour", "You used the last of the rye on Thursday.", quiet: true) } }
                Button("Send two that stack") { go { try await News.send("The soup is done", "It keeps warm for an hour.", stack: "soup"); try await News.send("The soup is getting cold", "Turn it off, or eat.", stack: "soup", after: 9) } }
            } footer: { Text(refused ? "Notifications are off for this app. They can be allowed in Settings." : said.isEmpty ? "They arrive five seconds later. Leave the app or lock the phone." : said) }
        }
        .navigationTitle("Bread and soup").toolbarTitleDisplayMode(.inline)
    }
    private func look(_ title: String, _ words: String, _ when: String, picture: Bool) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: "oven.fill").font(.title2).foregroundStyle(.white).frame(width: 40, height: 40).background(Color(red: 0.62, green: 0.25, blue: 0.10), in: .rect(cornerRadius: 9, style: .continuous))
            VStack(alignment: .leading, spacing: 2) { HStack(alignment: .firstTextBaseline) { Text(title).font(.headline); Spacer(); Text(when).font(.footnote).foregroundStyle(.secondary) }; Text(words).font(.subheadline) }
            if picture { Photo("bread.webp").scaledToFill().frame(width: 44, height: 44).clipShape(.rect(cornerRadius: 8)) }
        }
        .padding(.vertical, 4).accessibilityElement(children: .combine)
    }
    private func go(_ send: @escaping () async throws -> Void) { Task { guard await News.allow() else { refused = true; return }; do { try await send(); said = "On its way. Lock the phone now." } catch { said = "That did not work. Try once more." } } }
    /// Notifications take JPEG and PNG, not WebP.
    private static func jpeg() -> URL? { guard let d = Photo.read("bread.webp")?.jpegData(compressionQuality: 0.85) else { return nil }; let u = FileManager.default.temporaryDirectory.appending(path: "bread.jpg"); try? d.write(to: u); return u }
}
