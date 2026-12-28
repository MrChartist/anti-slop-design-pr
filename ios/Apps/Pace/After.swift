import SwiftUI

/// The run afterwards. Every kilometre is a lane, and the lanes show which one was fast.
struct RunView: View {
    let run: Run
    @Environment(Runner.self) private var runner
    @Environment(\.dismiss) private var dismiss
    @ScaledMetric(relativeTo: .largeTitle) private var big = 52.0

    var body: some View {
        let before = runner.runs.filter { $0.way == run.way && $0.on < run.on - 3600 }.max { $0.on < $1.on }, gain = before.map { $0.seconds - run.seconds }, best = run.splits.enumerated().filter { run.metres - Double($0.offset) * 1000 >= 1000 }.min { $0.element < $1.element }?.offset
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 28) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text(gain.map { abs($0) < 2 ? "The same as last time" : "\(Int(abs($0).rounded())) seconds \($0 > 0 ? "faster" : "slower")" } ?? "Your first \(km(run.metres))").font(.system(size: big, weight: .black)).fontWidth(.compressed).tightLines(0.16).fixedSize(horizontal: false, vertical: true)
                        Text("\(km(run.metres)) in \(clock(run.seconds)), \(clock(run.pace)) for each kilometre\(before.map { ", against \($0.on.formatted(.dateTime.weekday(.wide)))" } ?? "").").font(.title3).foregroundStyle(.secondary)
                    }
                    Line(way: Way.named(run.way), run: run).frame(height: 270)
                    VStack(alignment: .leading, spacing: 10) { Text("Kilometre by kilometre").font(.title2.bold()); Lanes(run: run, before: before); if let best { Text("Number \(best + 1) was the fastest. The thin line is \(before.map { $0.on.formatted(.dateTime.weekday(.wide)) } ?? "not there yet").").foregroundStyle(.secondary) } }
                }
                .padding(.horizontal, 20).padding(.bottom, 30)
            }
            .navigationTitle(Way.named(run.way).name).toolbarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done", systemImage: "checkmark", role: .confirm) { dismiss() } }; ToolbarItem(placement: .topBarLeading) { ShareLink(item: "\(Way.named(run.way).name): \(km(run.metres)) in \(clock(run.seconds))") } }
        }
    }
}

/// Lanes of clay with a white strip in each: the shorter the strip, the shorter it took.
struct Lanes: View {
    let run: Run
    let before: Run?
    @ScaledMetric(relativeTo: .body) private var high = 42.0

    var body: some View {
        let full = run.splits.enumerated().map { i, s in s / min(1, (run.metres - Double(i) * 1000) / 1000) }, old = before.map { b in b.splits.enumerated().map { i, s in s / min(1, (b.metres - Double(i) * 1000) / 1000) } } ?? [], low = (full + old).min() ?? 1, most = (full + old).max() ?? 2
        VStack(spacing: 0) {
            ForEach(Array(full.enumerated()), id: \.offset) { i, s in
                GeometryReader { room in
                    let way = room.size.width - 104, x = { (v: Double) in way * (0.30 + 0.70 * (v - low) / max(1, most - low)) }
                    ZStack(alignment: .leading) {
                        Text("\(i + 1)").font(.system(.title3, weight: .black)).fontWidth(.compressed).foregroundStyle(.white).padding(.leading, 14)
                        UnevenRoundedRectangle(bottomTrailingRadius: 4, topTrailingRadius: 4).fill(.white).frame(width: x(s), height: room.size.height * 0.36).offset(x: 36)
                        if i < old.count { Rectangle().fill(.white.opacity(0.75)).frame(width: 2, height: room.size.height * 0.74).offset(x: 36 + x(old[i])) }
                        Text(clock(s)).font(.body.weight(.semibold)).monospacedDigit().foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .trailing).padding(.trailing, 14)
                    }
                    .frame(maxHeight: .infinity)
                }
                .frame(height: high).overlay(alignment: .bottom) { if i < full.count - 1 { Rectangle().fill(.white.opacity(0.62)).frame(height: 1.4) } }
                .accessibilityElement(children: .ignore).accessibilityLabel("Kilometre \(i + 1): \(clock(s))")
            }
        }
        .background(Color.clay).clipShape(.rect(cornerRadius: 12, style: .continuous))
    }
}

/// The way from above: broad where you were slow, thin where you flew.
struct Line: View {
    let way: Way
    let run: Run?
    var body: some View {
        Canvas { space, size in
            let box = CGSize(width: size.width, height: size.height - 16), n = 240, low = run?.splits.dropLast().min() ?? 0, high = run?.splits.dropLast().max() ?? 1
            for i in 0..<n {
                let a = Double(i) / Double(n), b = Double(i + 1) / Double(n), k = run.map { r -> Double in let x = a * way.metres / 1000 - 0.5, j = max(0, min(r.splits.count - 1, Int(x.rounded(.down)))), h = min(r.splits.count - 1, j + 1), f = max(0, min(1, x - Double(j))), s = r.splits[j] * (1 - f) + r.splits[h] * f; return max(0, min(1, (s - low) / max(1, high - low))) } ?? 0.3
                var p = Path(); p.move(to: way.point(a, in: box)); p.addLine(to: way.point(b + 0.0015, in: box)); space.stroke(p, with: .color(.clayText), style: StrokeStyle(lineWidth: 3 + 11 * k, lineCap: .round))
            }
            // names stand outside the line, on the first free place; one that finds none is left to the list below
            let road = (0..<160).map { way.point(Double($0) / 160, in: box) }, mid = CGPoint(x: road.reduce(0) { $0 + $1.x } / 160, y: road.reduce(0) { $0 + $1.y } / 160); var taken: [CGRect] = []
            func name(_ words: String, at p: CGPoint) {
                let text = space.resolve(Text(words).font(.subheadline.weight(.semibold))), s = text.measure(in: size), out = atan2(p.y - mid.y, p.x - mid.x)
                for turn in [0, 0.5, -0.5, 1, -1, 1.5, -1.5] {
                    let a = out + turn, c = CGPoint(x: p.x + cos(a) * (18 + s.width / 2), y: p.y + sin(a) * (16 + s.height / 2)), room = CGRect(x: c.x - s.width / 2, y: c.y - s.height / 2, width: s.width, height: s.height)
                    guard CGRect(origin: .zero, size: size).contains(room), !taken.contains(where: { $0.insetBy(dx: -8, dy: -2).intersects(room) }), !road.contains(where: { room.insetBy(dx: -7, dy: -5).contains($0) }) else { continue }
                    taken.append(room); space.draw(text, in: room); return
                }
            }
            let s = way.point(0, in: box); space.fill(Path(ellipseIn: CGRect(x: s.x - 8, y: s.y - 8, width: 16, height: 16)), with: .color(.primary)); name("Home", at: s)
            for m in way.marks where m.climb || way.marks.count < 4 { let p = way.point(m.at / way.metres, in: box); space.fill(Path(ellipseIn: CGRect(x: p.x - 4, y: p.y - 4, width: 8, height: 8)), with: .color(Color(.systemBackground))); name(m.what, at: p) }
        }
        .accessibilityLabel("The way seen from above")
    }
}

struct WeekView: View {
    @Environment(Runner.self) private var runner
    @State private var open: Run?
    @ScaledMetric(relativeTo: .largeTitle) private var big = 46.0
    @ScaledMetric(relativeTo: .body) private var high = 52.0

    var body: some View {
        let cal = Calendar.current, today = cal.startOfDay(for: currentTime()), days = (0..<7).map { today - Double(6 - $0) * 86400 }, on = { (d: Date) in runner.runs.filter { cal.isDate($0.on, inSameDayAs: d) } }, sum = days.flatMap(on).reduce(0) { $0 + $1.metres }, was = runner.runs.filter { $0.on < days[0] && $0.on >= days[0] - 7 * 86400 }.reduce(0) { $0 + $1.metres }
        NavigationStack {
            ScrollView {
                if runner.runs.isEmpty { ContentUnavailableView("No runs yet", systemImage: "figure.run", description: Text("The first one can be short. Down the street and back counts.")).padding(.top, 120) } else {
                    VStack(alignment: .leading, spacing: 24) {
                        VStack(alignment: .leading, spacing: 6) { Text("\(km(sum)) in seven days").font(.system(size: big, weight: .black)).fontWidth(.compressed).tightLines(0.14).fixedSize(horizontal: false, vertical: true); Text(sum >= was ? "\(km(sum - was)) more than the week before." : "\(km(was - sum)) less than the week before. Rest is part of it.").font(.title3).foregroundStyle(.secondary) }
                        VStack(spacing: 0) {
                            ForEach(days, id: \.self) { d in
                                let there = on(d), m = there.reduce(0) { $0 + $1.metres }
                                Button { open = there.first } label: {
                                    HStack(spacing: 12) {
                                        Text(d == today ? "Today" : d.formatted(.dateTime.weekday(.abbreviated))).font(.body.weight(.semibold)).frame(width: high * 1.15, alignment: .leading)
                                        GeometryReader { room in if m > 0 { UnevenRoundedRectangle(bottomTrailingRadius: 4, topTrailingRadius: 4).fill(.white).frame(width: room.size.width * m / 9000, height: high * 0.34).frame(maxHeight: .infinity) } }
                                        Text(m > 0 ? km(m) : "").monospacedDigit().font(.body.weight(.semibold))
                                    }
                                    .foregroundStyle(.white).padding(.horizontal, 14).frame(height: high).contentShape(.rect)
                                }
                                .buttonStyle(.plain).allowsHitTesting(!there.isEmpty).accessibilityLabel("\(d.formatted(.dateTime.weekday(.wide))): \(m > 0 ? km(m) : "rest")").overlay(alignment: .bottom) { if d != today { Rectangle().fill(.white.opacity(0.62)).frame(height: 1.4) } }
                            }
                        }
                        .background(Color.clay).clipShape(.rect(cornerRadius: 12, style: .continuous))
                        VStack(alignment: .leading, spacing: 0) { Text("Before that").font(.title2.bold()).padding(.bottom, 6); ForEach(runner.runs.filter { $0.on < days[0] }.sorted { $0.on > $1.on }) { r in Button { open = r } label: { HStack(alignment: .firstTextBaseline) { VStack(alignment: .leading) { Text(Way.named(r.way).name).font(.headline); Text(r.on.formatted(.dateTime.weekday(.wide).day().month(.wide))).font(.subheadline).foregroundStyle(.secondary) }; Spacer(); Text(clock(r.seconds)).monospacedDigit() }.padding(.vertical, 12).contentShape(.rect) }.buttonStyle(.plain); Divider() } }
                    }
                    .padding(.horizontal, 20).padding(.bottom, 30)
                }
            }
            .navigationTitle("Week").toolbarTitleDisplayMode(.inlineLarge)
        }
        .sheet(item: $open) { RunView(run: $0) }
    }
}

/// The ways one knows, drawn. The best time stands with each, and it can be run again from here.
struct WaysView: View {
    @Binding var tab: Int
    @Environment(Runner.self) private var runner
    @State private var path: [Way] = Launch.screen == "way" ? [Way.all[2]] : []
    @Namespace private var space

    var body: some View {
        NavigationStack(path: $path) {
            ScrollView {
                VStack(alignment: .leading, spacing: 30) {
                    ForEach(Way.all) { w in NavigationLink(value: w) { VStack(alignment: .leading, spacing: 10) { Line(way: w, run: nil).frame(height: 210); Text(w.name).font(.title2.bold()); Text("\(km(w.metres))\(best(w).map { ", best \(clock($0.seconds))" } ?? "")").foregroundStyle(.secondary) }.contentShape(.rect) }.buttonStyle(.plain).matchedTransitionSource(id: w.id, in: space); if w != Way.all.last { Divider() } }
                }
                .padding(.horizontal, 20).padding(.bottom, 24)
            }
            .navigationTitle("Ways").toolbarTitleDisplayMode(.inlineLarge)
            .navigationDestination(for: Way.self) { w in
                List {
                    Section { Line(way: w, run: best(w)).frame(height: 280).listRowSeparator(.hidden) }.listRowBackground(Color.clear)
                    Section("On the way") { ForEach(w.marks, id: \.self) { m in LabeledContent { Text(km(m.at)).monospacedDigit() } label: { Text(m.what).font(.headline); Text(m.how) } } }
                    Section("Times you ran it") { let all = runner.runs.filter { $0.way == w.id }.sorted { $0.on > $1.on }; if all.isEmpty { Text("Not yet") }; ForEach(all) { r in LabeledContent(r.on.formatted(.dateTime.weekday(.wide).day().month(.wide)), value: clock(r.seconds)) } }
                }
                .navigationTitle(w.name).toolbarTitleDisplayMode(.inline).toolbarVisibility(.hidden, for: .tabBar).navigationTransition(.zoom(sourceID: w.id, in: space))
                .safeAreaBar(edge: .bottom) { Button { runner.way = w; path = []; tab = 0 } label: { Text("Run this one").frame(maxWidth: .infinity) }.mainButton().controlSize(.extraLarge).padding(.horizontal, 20).padding(.bottom, 8) }
            }
        }
    }
    private func best(_ w: Way) -> Run? { runner.runs.filter { $0.way == w.id }.min { $0.seconds < $1.seconds } }
}
