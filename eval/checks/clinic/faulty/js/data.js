(function () {
  const treatments = [
    { id: 'checkup', name: 'Check-up and clean', area: 'teeth', price: 62, minutes: 40, who: ['imke', 'tobiah', 'ansa'],
      short: 'Every tooth looked at, tartar off, polish.',
      more: 'We look at teeth, gums and tongue, take off tartar and tell you what can wait and what cannot. X-rays are only taken when there is a reason, and cost nothing extra.' },
    { id: 'filling', name: 'White filling', area: 'teeth', price: 118, minutes: 45, who: ['imke', 'tobiah'],
      short: 'One tooth, numbed and filled in one visit.',
      more: 'The colour is matched to the tooth beside it. You can eat on it once the numbness has gone, usually after two hours.' },
    { id: 'root', name: 'Root canal', area: 'teeth', price: 460, minutes: 90, who: ['imke'],
      short: 'Saves a tooth whose nerve is infected.',
      more: 'You are numb throughout. Most people need one long visit; if a second is needed it is in the price. A crown on top is separate.' },
    { id: 'crown', name: 'Porcelain crown', area: 'teeth', price: 720, minutes: 75, who: ['imke'],
      short: 'A made-to-measure cap for a broken tooth.',
      more: 'The first visit shapes the tooth and takes a mould. You wear a temporary crown for two weeks, then we fit the real one. Both visits are in the price.' },
    { id: 'implant', name: 'Single implant', area: 'teeth', price: 2350, minutes: 120, who: ['imke'],
      short: 'A titanium root and a new tooth on top.',
      more: 'Four visits over about five months, because the bone needs time to grow around the root. The price covers all four and a check a year later.' },
    { id: 'whitening', name: 'Whitening at home', area: 'teeth', price: 285, minutes: 30, who: ['ansa'],
      short: 'Trays made for you, gel for two weeks.',
      more: 'We make the trays from a mould of your teeth. Expect teeth to feel cold for a few days. Fillings and crowns do not change colour.' },
    { id: 'guard', name: 'Night guard for grinding', area: 'teeth', price: 190, minutes: 30, who: ['tobiah', 'ansa'],
      short: 'A clear guard to wear while you sleep.',
      more: 'A thin guard for the upper teeth. It lasts about three years. Bring it to your check-up and we clean it for you.' },
    { id: 'first', name: 'Child’s first visit', area: 'teeth', price: 0, minutes: 20, who: ['tobiah'],
      short: 'Ride the chair, count the teeth, take a sticker.',
      more: 'For children up to six. Nothing is drilled or pulled. A grown-up stays in the room and may hold a hand.' },
    { id: 'hearing', name: 'Hearing test', area: 'ears', price: 45, minutes: 50, who: ['perpetua', 'rafe'],
      short: 'Quiet room, headphones, answers the same day.',
      more: 'You press a button when you hear a sound, then repeat some words. You take the chart home, whether or not you buy anything.' },
    { id: 'wax', name: 'Ear wax removal', area: 'ears', price: 58, minutes: 30, who: ['perpetua', 'rafe'],
      short: 'Gentle suction, both ears, no water.',
      more: 'Put two drops of olive oil in each ear on the three evenings before. If there is nothing to remove, you pay nothing.' },
    { id: 'aids', name: 'Hearing aids, a pair', area: 'ears', price: 1480, minutes: 75, who: ['rafe'],
      short: 'Fitted and tuned, with a 45-day try-out.',
      more: 'You wear them at home for 45 days and come back twice for tuning. If they do not help, you return them and we give the money back.' },
    { id: 'service', name: 'Hearing aid service', area: 'ears', price: 35, minutes: 25, who: ['rafe'],
      short: 'Clean, new tubes, fresh batteries, any make.',
      more: 'Bring aids bought anywhere. We tell you before we start if a part has to be ordered and what it costs.' },
    { id: 'tinnitus', name: 'Tinnitus talk', area: 'ears', price: 84, minutes: 60, who: ['perpetua'],
      short: 'An hour about the ringing and what eases it.',
      more: 'Bring notes on when it is loudest. You leave with a written plan. There is no cure to sell you, and we will say so.' },
    { id: 'plugs', name: 'Moulded ear plugs', area: 'ears', price: 96, minutes: 30, who: ['perpetua', 'rafe'],
      short: 'For drummers, swimmers and light sleepers.',
      more: 'We take a mould of each ear; the plugs are ready in ten days. Tell us what they are for, because each kind lets different sounds through.' }
  ];

  const people = [
    { id: 'imke', name: 'Dr Imke Vossberg', role: 'Dentist: root canals, crowns, implants', days: [1, 2, 4] },
    { id: 'tobiah', name: 'Dr Tobiah Quill', role: 'Dentist: children and fillings', days: [2, 3, 5, 6] },
    { id: 'ansa', name: 'Ansa Lindqvarn', role: 'Hygienist', days: [1, 2, 3, 4, 5] },
    { id: 'perpetua', name: 'Perpetua Okello-Bray', role: 'Audiologist', days: [1, 3, 4] },
    { id: 'rafe', name: 'Rafe Dunmorrow', role: 'Hearing aid specialist', days: [2, 4, 5, 6] }
  ];

  // opening hours, Sunday first, in minutes after midnight
  const hours = [null, [510, 1050], [510, 1050], [510, 1050], [510, 1170], [510, 1050], [540, 780]];

  const pad = n => String(n).padStart(2, '0');
  const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const day = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const clock = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  const long = k => day(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
  const money = n => {
    if (n === 0) return '£0';
    const whole = Math.abs(n - Math.round(n)) < 0.005;
    return '£' + n.toLocaleString('en-GB', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
  };
  const price = n => (n === 0 ? 'Free' : money(n));
  const treatment = id => treatments.find(t => t.id === id);
  const person = id => people.find(p => p.id === id);
  const LAST = 100;

  function mix(text) {
    let h = 2166136261;
    for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967296;
  }

  // free times of one person, or of everybody who does the treatment when personId is 'any'
  function free(treatmentId, personId, k) {
    const t = treatment(treatmentId);
    if (!t) return [];
    if (personId === 'any') return [...new Set(t.who.flatMap(p => free(treatmentId, p, k)))].sort();
    const d = day(k), p = person(personId), open = hours[d.getDay()];
    if (!p || !t.who.includes(personId) || !open || !p.days.includes(d.getDay())) return [];
    if (d <= today() || d > plus(today(), LAST)) return [];
    const list = [];
    for (let m = open[0]; m + t.minutes <= open[1]; m += 45) {
      if (mix(personId + k + m) < 0.38) list.push(clock(m));
    }
    return list;
  }

  function firstFree(treatmentId, personId, count) {
    const out = [];
    for (let i = 1; i <= LAST && out.length < count; i++) {
      const k = key(plus(today(), i));
      for (const time of free(treatmentId, personId, k).slice(0, 2)) if (out.length < count) out.push({ date: k, time });
    }
    return out;
  }

  const store = {
    get(area, name, other) { try { return JSON.parse(area.getItem(name)) ?? other; } catch (e) { return other; } },
    set(area, name, value) { try { area.setItem(name, JSON.stringify(value)); return true; } catch (e) { return false; } },
    drop(area, name) { try { area.removeItem(name); } catch (e) { /* nothing kept */ } }
  };

  window.MM = { treatments, people, hours, key, day, plus, today, clock, long, money, price, treatment, person, free, firstFree, store, LAST };
}());
