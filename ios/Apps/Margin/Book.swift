import SwiftUI

nonisolated struct Book: Identifiable, Hashable {
    let id: String, title: String, by: String, chapter: String, year: String
    let ground: [Double], ink: [Double]
    static let all = [
        Book(id: "walden", title: "Walden", by: "Henry David Thoreau", chapter: "Where I Lived, and What I Lived For", year: "1854", ground: [0.13, 0.33, 0.29], ink: [0.90, 0.93, 0.80]),
        Book(id: "whale", title: "Moby-Dick", by: "Herman Melville", chapter: "Loomings", year: "1851", ground: [0.90, 0.88, 0.82], ink: [0.09, 0.15, 0.23]),
        Book(id: "alice", title: "Alice’s Adventures in Wonderland", by: "Lewis Carroll", chapter: "Down the Rabbit-Hole", year: "1865", ground: [0.94, 0.67, 0.20], ink: [0.33, 0.07, 0.13]),
    ]
    static func named(_ id: String) -> Book { all.first { $0.id == id } ?? all[0] }

    /// Paragraphs, each cut into its sentences. A sentence is what one marks and writes about.
    var text: [[Substring]] {
        guard let url = Bundle.main.url(forResource: id, withExtension: "txt"), let all = try? String(contentsOf: url, encoding: .utf8) else { return [] }
        return all.split(separator: "\n").map(Book.sentences)
    }
    static func sentences(_ p: Substring) -> [Substring] {
        var out: [Substring] = [], start = p.startIndex
        p.enumerateSubstrings(in: p.startIndex..<p.endIndex, options: .bySentences) { _, range, _, _ in out.append(p[range]); start = range.upperBound }
        if start < p.endIndex { out.append(p[start...]) }
        return out.isEmpty ? [p] : out
    }
}

nonisolated struct Place: Hashable, Codable, Comparable { let p: Int, s: Int; static func < (a: Place, b: Place) -> Bool { (a.p, a.s) < (b.p, b.s) } }

nonisolated struct Note: Identifiable, Hashable, Codable {
    var id = UUID()
    let book: String
    let at: Place
    let line: String
    var words: String
    var on: Date
}

@Observable final class Library {
    var notes: [Note] = [] { didSet { keep(notes, "notes") } }
    /// The furthest paragraph read, and the one that was open last.
    var read: [String: Int] = [:] { didSet { keep(read, "read") } }

    init() {
        if Launch.screen == nil { notes = get("notes") ?? []; read = get("read") ?? [:]; return }
        guard !["first", "nonotes"].contains(Launch.screen) else { return }
        let w = Book.named("walden").text; read = ["walden": Launch.screen == "finished" ? 999 : 5, "whale": 3]
        for (p, s, words) in [(0, 1, "He buys farms the way I open tabs."), (0, 4, "Is this envy or relief?"), (1, 1, ""), (1, 4, "Read this to Mum. She moved four times before I was six."), (2, 0, "The best deal is the one that falls through.")] where w.indices.contains(p) && w[p].indices.contains(s) { notes.append(Note(book: "walden", at: Place(p: p, s: s), line: String(w[p][s]).trimmingCharacters(in: .whitespaces), words: words, on: currentTime() - Double(9 - p) * 86400)) }
        let m = Book.named("whale").text; if let f = m.first, f.count > 2 { notes.append(Note(book: "whale", at: Place(p: 0, s: 2), line: String(f[2]).trimmingCharacters(in: .whitespaces), words: "So I am not the only one who walks to the harbour.", on: currentTime() - 30 * 86400)) }
    }
    func note(_ book: Book, _ at: Place) -> Note? { notes.first { $0.book == book.id && $0.at == at } }
    private func keep(_ v: some Encodable, _ key: String) { if Launch.screen == nil { UserDefaults.standard.set(try? JSONEncoder().encode(v), forKey: key) } }
    private func get<T: Decodable>(_ key: String) -> T? { UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) } }
}

nonisolated enum Light: String, CaseIterable, Identifiable {
    case white = "White", cream = "Cream", grey = "Grey", night = "Night"
    var id: String { rawValue }
    var paper: Color { switch self { case .white: Color(red: 1, green: 1, blue: 1); case .cream: Color(red: 0.975, green: 0.945, blue: 0.875); case .grey: Color(red: 0.235, green: 0.24, blue: 0.25); case .night: .black } }
    var ink: Color { switch self { case .white: Color(red: 0.08, green: 0.08, blue: 0.09); case .cream: Color(red: 0.23, green: 0.15, blue: 0.08); case .grey: Color(red: 0.90, green: 0.90, blue: 0.88); case .night: Color(red: 0.76, green: 0.73, blue: 0.68) } }
    var mark: Color { switch self { case .white, .cream: Color(red: 1, green: 0.84, blue: 0.30).opacity(0.62); default: Color(red: 0.80, green: 0.58, blue: 0.10).opacity(0.48) } }
    var pen: Color { switch self { case .white, .cream: Color(red: 0.72, green: 0.17, blue: 0.11); default: Color(red: 1, green: 0.68, blue: 0.54) } }
    var dark: Bool { self == .grey || self == .night }
}
