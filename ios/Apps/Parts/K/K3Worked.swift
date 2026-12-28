import SwiftUI

// MARK: The part. Copy from here.

/// Three endings, each made of what really happened: paid gives a slip of paper, sent lets the letter fall into the box, booked draws a ring round the day.
struct SlipEnding: View {
    let lines: [(String, String)], total: String
    @State private var out: Double
    init(lines: [(String, String)], total: String, still: Bool = false) { self.lines = lines; self.total = total; _out = State(initialValue: still ? 1 : 0) }
    var body: some View {
        VStack(spacing: 0) {
            Capsule().fill(.black).frame(width: 290, height: 12).zIndex(1)
            VStack(alignment: .leading, spacing: 9) { ForEach(lines, id: \.0) { l in HStack { Text(l.0); Spacer(); Text(l.1) } }; Divider().overlay(.black); HStack { Text("Paid").bold(); Spacer(); Text(total).bold() }; Text("Thank you, and mind the step.").padding(.top, 6) }
                .font(.system(.body, design: .monospaced)).foregroundStyle(.black).padding(20).padding(.bottom, 14).frame(width: 262).background { K3Torn().fill(Color(red: 0.985, green: 0.98, blue: 0.96)) }
                .visualEffect { [out] c, g in c.offset(y: -g.size.height * (1 - out)) }.mask(alignment: .top) { Rectangle().frame(height: 700) }.offset(y: -6)
        }
        .onAppear { withAnimation(.timingCurve(0.3, 0, 0.2, 1, duration: 1.5)) { out = 1 } }
    }
}

struct LetterEnding: View {
    @State private var down: Double
    init(still: Bool = false) { _down = State(initialValue: still ? 0.52 : 0) }
    var body: some View {
        ZStack(alignment: .top) {
            ZStack { RoundedRectangle(cornerRadius: 4).fill(Color(red: 0.97, green: 0.95, blue: 0.90)); Path { p in p.move(to: .zero); p.addLine(to: CGPoint(x: 100, y: 62)); p.addLine(to: CGPoint(x: 200, y: 0)) }.stroke(.black.opacity(0.22), lineWidth: 1.5) }.frame(width: 200, height: 128).offset(y: down * 190).mask(alignment: .top) { Rectangle().frame(width: 220, height: 150) }
            VStack(spacing: 0) { Capsule().fill(.black.opacity(0.75)).frame(width: 226, height: 13).padding(.top, 26); Spacer(); Text("Emptied at six").font(.headline).foregroundStyle(.white).padding(.bottom, 24) }.frame(width: 280, height: 210).background(alignment: .top) { UnevenRoundedRectangle(topLeadingRadius: 90, bottomLeadingRadius: 14, bottomTrailingRadius: 14, topTrailingRadius: 90, style: .continuous).fill(Color(red: 0.76, green: 0.16, blue: 0.12)) }.offset(y: 118).zIndex(-1)
        }
        .frame(height: 330, alignment: .top).onAppear { withAnimation(.easeIn(duration: 0.9).delay(0.4)) { down = 1 } }
    }
}

struct RingEnding: View {
    let day: Int, first: Int, count: Int
    @State private var drawn: Double
    init(day: Int, first: Int, count: Int, still: Bool = false) { self.day = day; self.first = first; self.count = count; _drawn = State(initialValue: still ? 1 : 0) }
    var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 7), spacing: 4) {
            ForEach(0..<(first + count), id: \.self) { i in let d = i - first + 1; Text(d > 0 ? d.formatted() : "").font(.title3.weight(d == day ? .bold : .regular)).monospacedDigit().frame(maxWidth: .infinity, minHeight: 44).overlay { if d == day { K3Pencil().trim(from: 0, to: drawn).stroke(Color(red: 0.85, green: 0.20, blue: 0.13), style: StrokeStyle(lineWidth: 3.5, lineCap: .round)).padding(-5) } } }
        }
        .onAppear { withAnimation(.easeInOut(duration: 0.8).delay(0.3)) { drawn = 1 } }
    }
}

private nonisolated struct K3Torn: Shape { func path(in r: CGRect) -> Path { var p = Path(); p.move(to: .zero); p.addLine(to: CGPoint(x: r.width, y: 0)); p.addLine(to: CGPoint(x: r.width, y: r.height - 7)); let n = 22; for i in 0..<n { let x = r.width * (1 - (Double(i) + 0.5) / Double(n)), e = r.width * (1 - Double(i + 1) / Double(n)); p.addLine(to: CGPoint(x: x, y: r.height)); p.addLine(to: CGPoint(x: e, y: r.height - 7)) }; p.closeSubpath(); return p } }
/// A ring drawn by hand: it does not quite meet itself.
private nonisolated struct K3Pencil: Shape { func path(in r: CGRect) -> Path { var p = Path(); for i in 0...60 { let t = Double(i) / 60, a = -1.9 + t * 2.16 * .pi, w = 0.92 + 0.10 * t + 0.03 * sin(a * 2); let q = CGPoint(x: r.midX + cos(a) * r.width / 2 * w, y: r.midY + sin(a) * r.height / 2 * w); if i == 0 { p.move(to: q) } else { p.addLine(to: q) } }; return p } }

// MARK: In use

struct K3Demo: View {
    enum Kind: String, CaseIterable { case paid = "Paid", sent = "Sent", booked = "Booked" }
    @State private var kind: Kind = Ask.state == "sent" ? .sent : Ask.state == "booked" ? .booked : .paid
    @State private var again = 0
    @Environment(\.accessibilityReduceMotion) private var calm
    var body: some View {
        let still = calm || Ask.part != nil
        VStack(spacing: 0) {
            Group { switch kind { case .paid: SlipEnding(lines: [("2 rolls", "1.80"), ("1 rye", "4.60"), ("Coffee", "2.40")], total: "€8.80", still: still); case .sent: LetterEnding(still: still); case .booked: RingEnding(day: 17, first: 2, count: 31, still: still) } }.id("\(kind)\(again)").frame(maxWidth: .infinity, minHeight: 380, alignment: .top).padding(.top, 24).dynamicTypeSize(...DynamicTypeSize.xLarge)
            Spacer()
            VStack(alignment: .leading, spacing: 6) { Text(kind == .paid ? "It is in the bag" : kind == .sent ? "It leaves at six" : "The hut is yours on the 17th").font(.largeTitle.bold()).tracking(-0.6); Text(kind == .paid ? "Your slip is kept under Receipts." : kind == .sent ? "Until then you can still take it back." : "The door code comes the evening before.").font(.title3).foregroundStyle(.secondary) }.frame(maxWidth: .infinity, alignment: .leading)
            Button { again += 1 } label: { Text("Once more").frame(maxWidth: .infinity) }.buttonStyle(.glass).controlSize(.extraLarge).padding(.top, 20)
        }
        .padding(20).background((kind == .paid ? Color(red: 0.93, green: 0.76, blue: 0.42) : kind == .sent ? Color(red: 0.68, green: 0.83, blue: 0.90) : Color(red: 0.90, green: 0.90, blue: 0.87)).ignoresSafeArea()).environment(\.colorScheme, .light)
        .toolbar { ToolbarItem(placement: .principal) { Picker("What happened", selection: $kind) { ForEach(Kind.allCases, id: \.self) { Text($0.rawValue) } }.pickerStyle(.segmented).frame(width: 240) } }.sensoryFeedback(.success, trigger: kind).sensoryFeedback(.success, trigger: again)
    }
}
