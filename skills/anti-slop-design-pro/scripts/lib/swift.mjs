// SwiftUI, read as source. Structural where it matters: a modifier counts only where it is attached, and a finding is
// dropped when its remedy is on the same view. Rates per rule were measured on generated and human screens before use.

const blank = (s) => s.replace(/[^\n]/g, ' ');
/** Where the bracket at i closes, or the end of the file. Strings are already emptied. */
function close(s, i) { const o = s[i], c = { '(': ')', '{': '}', '[': ']' }[o]; let n = 0; for (let k = i; k < s.length; k++) { if (s[k] === o) n++; else if (s[k] === c && !--n) return k; } return s.length - 1; }
/** The view that starts at i, up to the end of its trailing closures and modifiers. */
function chain(s, i) {
  let k = i; while (/[\w.]/.test(s[k] || '')) k++;
  for (;;) { const m = /^\s*(?=[({])/.exec(s.slice(k, k + 400)); if (m) { k = close(s, k + m[0].length) + 1; continue; } const t = /^\s*(?:\.\w+|\w+:(?=\s*\{))/.exec(s.slice(k, k + 400)); if (t) { k += t[0].length; continue; } return s.slice(i, k); }
}
const each = (s, re, fn) => { for (const m of s.matchAll(re)) fn(m, m.index); };

export function lintSwift(src, hit) {
  const bare = src.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:"])\/\/[^\n]*/g, (m, a) => a + blank(m.slice(a.length)));
  const code = bare.replace(/#Preview[^{]*\{/g, (m) => m), s = code.replace(/"(?:\\.|[^"\\\n])*"/g, (m) => `"${' '.repeat(Math.max(0, m.length - 2))}"`);
  if (!/import SwiftUI|:\s*(?:some )?View\b/.test(s)) return;
  const previews = []; each(s, /#Preview[^{]*\{|PreviewProvider\s*\{/g, (m, i) => previews.push([i, close(s, i + m[0].length - 1)])); const live = (i) => !previews.some(([a, b]) => i > a && i < b);
  const line = (i) => src.slice(src.lastIndexOf('\n', i) + 1, src.indexOf('\n', i) < 0 ? undefined : src.indexOf('\n', i)).trim();
  const on = (id, re, ok = () => true) => each(s, re, (m, i) => { if (live(i) && ok(m, i)) hit(id, i, line(i)); });

  // generated defaults
  on('swift-gradient-hero', /Gradient\([^)\]]*?colors:\s*\[\s*(?:Color)?\.(?!black|white|clear)(\w+)[^,\]]*,\s*(?:Color)?\.(?!black|white|clear|\1\b)\w+/g);
  each(s, /\bHStack\b[^{\n]*\{/g, (m, i) => { const a = i + m[0].length - 1, kids = [...s.slice(a + 1, close(s, a)).matchAll(/^\s*([A-Za-z]\w+)\(/gm)].map((k) => k[1]); if (live(i) && kids.length >= 3 && kids.some((k, n) => k === kids[n + 1] && k === kids[n + 2] && !/^(?:Text|Spacer|Image|Label|Button|Divider|Circle|Rectangle|Capsule|Color|Link|Toggle|withAnimation|print|if|for|switch)$/.test(k))) hit('swift-stat-trio', i, `${kids[0]} three times in a row`); });
  each(code, /"[^"\n]*[\u{1F300}-\u{1FAFF}\u2B50\u2728][^"\n]*"/gu, (m, i) => { if (live(i)) hit('swift-emoji', i, m[0]); });
  on('swift-tinted-tile', /\.background\((?:\w+\.)*\w+\.opacity\(0?\.(?:0[89]|1\d?|2\d?)\)(?:,\s*in:|\)\s*\.(?:cornerRadius|clipShape))/g);
  each(s, /\bButton\b\s*[({]/g, (m, i) => { const c = chain(s, i), label = c.replace(/^Button\s*\([^)]*\)\s*\{[^{}]*\}\s*(?=label:)/, ''); if (live(i) && /\.frame\(maxWidth:\s*\.infinity/.test(label) && /\.background\([^\n]*(?:in:|\)\s*\.(?:cornerRadius|clipShape)\()/.test(label) && !/\.buttonStyle\(\s*(?!\.plain)/.test(c)) hit('swift-painted-button', i, line(i)); });
  if (/\bScrollView\b/.test(s) && !/navigationTitle|\.toolbar\b|navigationBarTitle/.test(s)) on('swift-no-app', /\.font\(\.largeTitle/g);
  on('swift-grey-rows', /\.background\(Color\(\.(?:systemGray[56]|secondarySystemBackground)\)\)\s*\.(?:cornerRadius|clipShape)/g);
  { const n = []; on('swift-shadow', /\.shadow\(/g, (m, i) => (n.push(i), n.length === 2)); }
  each(code, /"(?:Good (?:morning|afternoon|evening)\b|Welcome back\b)[^"\n]*"/g, (m, i) => { if (live(i)) hit('swift-greeting', i, m[0]); });

  // the costume
  on('swift-kerned-label', /\.(?:kerning|tracking)\(\s*(?:0?\.[6-9]|[1-9])/g);
  on('swift-forced-dark', /\.preferredColorScheme\(\s*\.dark\s*\)/g);
  on('swift-giant-numeral', /\.system\(\s*size:\s*(?:4[89]|[5-9]\d|1\d\d)[^)]*design:\s*\.rounded/g);
  on('swift-lit-line', /\.shadow\(\s*color:\s*(?!\.?(?:Color\.)?(?:black|white|gray|primary|clear))[^\n]*?radius:\s*\d+\s*\)/g);
  { const all = [...code.matchAll(/"[^"\n]*\S · \S[^\n]*"/g)].filter((m) => live(m.index)); if (all.length >= 3) hit('swift-middots', all[0].index, `${all[0][0]}, and ${all.length - 1} more`); }

  // glass out of place
  each(s, /\b(?:List|ForEach|LazyVStack|LazyVGrid|LazyHStack)\b[^{\n]*\{/g, (m, i) => { const a = i + m[0].length - 1, body = s.slice(a, close(s, a)), g = body.indexOf('.glassEffect('); if (g >= 0 && live(i)) hit('swift-glass-content', a + g, line(a + g)); });

  // floor
  each(s, /\bButton\b\s*[({]/g, (m, i) => {
    const c = chain(s, i), rest = bare.slice(i, i + c.length); if (!live(i) || !/\bImage\(\s*systemName:/.test(c) || /\bText\(|\bLabel\(|accessibilityLabel|accessibilityHidden|\bButton\(\s*(?:"|LocalizedStringKey|String|\w+(?:\.\w+)*\s*,)/.test(c)) return;
    if (/\b(?!Image|Button|Circle|Rectangle|RoundedRectangle|Capsule|ZStack|HStack|VStack|Group|Color|Spacer|Task|Font|Animation|UIImpactFeedbackGenerator|Edge|EdgeInsets)[A-Z]\w+\(/.test(c.replace(/^Button\s*\([^)]*\)|^Button\s*\{[^{}]*\}/, ''))) return; hit('swift-unnamed-button', i, (/systemName:\s*("[^"]*"|\w+)/.exec(rest) || [])[1]);
  });
  on('swift-tap-gesture', /\.onTapGesture\s*(?:\(\s*\)\s*)?\{/g, (m, i) => { const near = s.slice(i, Math.min(s.length, close(s, i + m[0].length - 1) + 500)); return !/^\s*\{?[^{}]*(?:resignFirstResponder|[fF]ocus\w*\s*=\s*(?:nil|false))/.test(s.slice(i + m[0].length)) && !/accessibility(?:AddTraits|Action|Hidden|Element)/.test(near) && !/accessibility(?:AddTraits|Action|Hidden)/.test(s.slice(Math.max(0, i - 400), i)); });
}
