// ---------- the rules: no page needed, test.mjs runs these ----------
const copy = x => JSON.parse(JSON.stringify(x));
const PLANT = Object.fromEntries(DATA.plants.map(p => [p.id, p]));
const BUYER = Object.fromEntries(DATA.buyers.map(b => [b.id, b]));
const cents = n => Math.round(n * 100);
const sum = a => a.reduce((t, n) => t + n, 0);

const start = () => ({orders: copy(DATA.orders).map(o => ({...o, quoted: bill(o).total})), pad: {}, riding: [], site: '', next: 1});
const dead = o => o.state === 'no' || o.state === 'off';
const line = (o, p) => o && o.lines.find(l => l.p === p);
const others = p => sum(Object.values(PLANT[p].others));

function given(S, p) {
  return sum(S.orders.filter(o => !dead(o)).map(o => (line(o, p) || {gets: 0}).gets));
}
// Trays kept back for one buyer, less what that buyer has already ordered.
function held(S, p, buyer) {
  const h = DATA.held[p];
  if (!h || (buyer && h.buyer !== buyer)) return 0;
  const his = S.orders.filter(o => o.buyer === h.buyer && !dead(o));
  const riding = S.riding.filter(r => r.p === p && r.buyer === h.buyer).map(r => r.n);
  return Math.max(0, h.n - sum(his.map(o => (line(o, p) || {gets: 0}).gets)) - sum(riding));
}
function left(S, p) {
  if (PLANT[p].wait) return 0;
  const riding = sum(S.riding.filter(r => r.p === p).map(r => r.n));
  return PLANT[p].ready - others(p) - given(S, p) - held(S, p) - (S.pad[p] || 0) - riding;
}
// The order a buyer can still do something about.
function current(S, buyer) {
  return S.orders.filter(o => o.buyer === buyer && o.state !== 'gone' && o.state !== 'off').pop();
}
function ways(S, buyer) {
  const t = BUYER[buyer].truck, o = current(S, buyer);
  if (DATA.trucks[t].state === 'gone' || (o && o.state === 'no')) return ['fetch'];
  return [t, 'fetch'];
}
const loadedOrder = o => !!o && o.state === 'in' && o.by === 'thu';

function draftOf(S, buyer) {
  const o = current(S, buyer), w = ways(S, buyer);
  const d = {by: w[0], q: {}, typed: {}, note: '', site: S.site, plants: !!BUYER[buyer].plants, count: {}};
  if (!o) return d;
  if (w.includes(o.by)) d.by = o.by;
  d.note = o.note || '';
  for (const l of o.lines) {
    if (l.asked) d.q[l.p] = l.asked;
    if (l.typed) d.typed[l.p] = l.typed;
  }
  if (o.want) { d.q = copy(o.want.q); d.note = o.want.note; }
  return d;
}
// What a buyer's numbers come to: trays asked for, and trays they'd get right now.
function linesFrom(S, buyer, d) {
  const o = current(S, buyer), old = o && !dead(o) ? o : null;
  return Object.keys(d.q).filter(p => d.q[p] > 0 && !PLANT[p].wait).map(p => {
    const was = line(old, p), asked = d.q[p];
    if (was && was.asked === asked) return {...copy(was), typed: d.typed[p]};
    const cap = Math.max(0, left(S, p)) + held(S, p, buyer) + (was ? was.gets : 0);
    const shared = was && was.settled && asked < was.asked;
    const gets = Math.min(asked, shared ? was.gets : cap);
    const l = {p, asked, gets, typed: d.typed[p]};
    if (shared) l.settled = true;
    if (shared && was.pencil) l.pencil = Math.min(was.pencil, asked - gets);
    if (was && was.loaded) l.loaded = was.loaded;
    if (was && was.fetch) l.fetch = Math.min(was.fetch, gets);
    return l;
  });
}
function money(buyer, by, lines, fee) {
  const b = BUYER[buyer], trays = sum(lines.map(l => l.gets));
  const sub = sum(lines.map(l => l.gets * cents(PLANT[l.p].price)));
  const off = b.offAt && trays >= b.offAt ? Math.round(sub * b.off / 100) : 0;
  const delivery = by !== 'fetch' && sub > 0 && sub < cents(DATA.freeAt) ? cents(DATA.delivery) : 0;
  const late = fee ? cents(DATA.latePull) : 0;
  return {trays, sub, off, delivery, late, total: sub - off + delivery + late};
}
const bill = o => money(o.buyer, o.by, o.lines, o.fee);
const isLate = (S, buyer, by) => DATA.trucks[by].state === 'loaded' && !loadedOrder(current(S, buyer));
// Cents missing to the $250 minimum. Counted on what was asked, so a short crop can't sink an order.
function under(by, lines) {
  const asked = sum(lines.map(l => l.asked * cents(PLANT[l.p].price)));
  return by === 'fetch' ? 0 : Math.max(0, cents(DATA.minimum) - asked);
}
function changed(S, buyer, d) {
  const was = draftOf(S, buyer), o = current(S, buyer);
  if (o && o.state === 'no') return true;
  const ids = new Set([...Object.keys(d.q), ...Object.keys(was.q)]);
  return [...ids].some(p => (d.q[p] || 0) !== (was.q[p] || 0)) || (!!o && (d.by !== was.by || d.note !== was.note || d.site !== was.site));
}
// The numbers on an order as Ruthanne last saw it. She has seen it once she answers it or says so.
const asked = o => Object.fromEntries(o.lines.filter(l => l.asked).map(l => [l.p, l.asked]));
const seenOf = o => o.want ? {q: asked(o), by: o.by} : o.seen;
const isNew = o => !!o.seen && !Object.keys(o.seen.q).length;
function keepSeen(o) { if (!o.seen) o.seen = {q: asked(o), by: o.by}; }
function gotIt(S, id) { delete S.orders.find(o => o.id === id).seen; }
// Lines where two sets of numbers differ, in the list's order.
const apart = (was, now) => DATA.plants.map(P => ({p: P.id, was: was[P.id] || 0, now: now[P.id] || 0})).filter(m => m.was !== m.now);
const marksOf = o => seenOf(o) && !isNew(o) ? apart(seenOf(o).q, o.want ? o.want.q : asked(o)) : [];
// The buyer's marks: what isn't sent yet, then what's sent and not seen.
function sheetMarks(S, buyer, d) {
  const o = current(S, buyer);
  if (!o) return [];
  const sent = draftOf(S, buyer).q, mine = apart(sent, d.q).map(m => ({...m, sent: false}));
  return mine.concat(marksOf(o).filter(m => !mine.some(x => x.p === m.p)).map(m => ({...m, sent: true})));
}
// Where a sheet stands: '' nothing on it, new = she has none, old = she has an earlier one, else what she has.
function standsAt(S, buyer, d) {
  const o = current(S, buyer), any = Object.values(d.q).some(n => n > 0);
  if (!o) return any ? 'new' : '';
  if (o.state === 'no') return 'new';
  return changed(S, buyer, d) ? 'old' : o.want ? 'asked' : o.state === 'late' ? 'late' : 'has';
}
const noSite = (buyer, d, lines) => !!BUYER[buyer].site && d.by !== 'fetch' && lines.length > 0 && !d.site.trim();

function send(S, buyer, d) {
  const o = current(S, buyer), lines = linesFrom(S, buyer, d);
  if (BUYER[buyer].site) S.site = d.site.trim();
  if (loadedOrder(o)) {
    const same = o.lines.every(l => (d.q[l.p] || 0) === l.asked) && lines.every(l => line(o, l.p));
    if (same) { o.note = d.note; delete o.want; } else o.want = {q: copy(d.q), note: d.note, came: DATA.now};
    delete o.answer;
    return;
  }
  const late = isLate(S, buyer, d.by);
  const next = {by: d.by, state: late ? 'late' : 'in', fee: late, lines, note: d.note, quoted: money(buyer, d.by, lines, late).total};
  if (!o) {
    if (lines.length) S.orders.push({id: 'T' + S.next++, buyer, came: DATA.now, how: 'the sheet', seen: {q: {}, by: d.by}, ...next});
    return;
  }
  keepSeen(o);
  // Trays that already went on Thursday's truck stay on the books until somebody takes them off.
  for (const l of o.lines) if (l.loaded) {
    if (!line(next, l.p)) lines.push({p: l.p, asked: 0, gets: 0});
    line(next, l.p).loaded = l.loaded;
  }
  Object.assign(o, next, {changed: DATA.now});
  delete o.answer;
  if (!lines.some(l => l.asked)) o.state = 'off';
  if (o.seen.by === o.by && !isNew(o) && !marksOf(o).length) delete o.seen;
}

// ---------- trucks and carts ----------
const onTruck = l => l.gets - (l.fetch || 0);
// Trays of one order standing on truck t: what's agreed, or for a late or dropped order what's already loaded.
function amounts(o, t) {
  const counts = o.by === t && (o.state === 'in' || o.state === 'gone');
  return o.lines.map(l => [l.p, counts ? onTruck(l) : t === 'thu' ? l.loaded || 0 : 0]).filter(a => a[1] > 0);
}
// Baskets hang, so they take no cart.
const cartPart = a => sum(a.map(([p, n]) => DATA.perCart[PLANT[p].size] ? n / DATA.perCart[PLANT[p].size] : 0));
const whole = x => Math.ceil(x - 1e-9);
function buyerCarts(S, t, buyer, instead) {
  const a = S.orders.filter(o => o.buyer === buyer).flatMap(o => instead && instead.id === o.id ? instead.amounts : amounts(o, t));
  const ride = S.riding.filter(r => t === 'thu' && r.buyer === buyer).map(r => [r.p, r.n]);
  return whole(cartPart(a.concat(ride)));
}
function carts(S, t, instead) {
  return sum(Object.values(DATA.trucks[t].others).map(x => Object.keys(x).length)) + sum(DATA.buyers.map(b => buyerCarts(S, t, b.id, instead)));
}
// Thursday's truck is loaded: whatever differs from what's agreed has to be put on or taken off.
function jobs(S) {
  const out = [];
  for (const o of S.orders) {
    if (o.state === 'gone' || (o.state === 'late' && o.by === 'thu')) continue;
    const yes = o.state === 'in' && o.by === 'thu';
    const d = o.lines.map(l => ({p: l.p, n: (yes ? onTruck(l) : 0) - (l.loaded || 0)})).filter(x => x.n);
    if (d.length) out.push({id: o.id, on: d.filter(x => x.n > 0), off: d.filter(x => x.n < 0)});
  }
  return out;
}
function jobDone(S, id) {
  const o = S.orders.find(x => x.id === id), yes = o.state === 'in' && o.by === 'thu';
  for (const l of o.lines) l.loaded = yes ? onTruck(l) : 0;
}

// ---------- the truck as it stands ----------
// One buyer's trays, cart by cart: [plant, trays, riding home]. Baskets hang by the last one.
function packed(S, t, buyer) {
  const n = buyerCarts(S, t, buyer), out = Array.from({length: n}, () => []);
  const all = S.orders.filter(o => o.buyer === buyer).flatMap(o => amounts(o, t))
    .concat(S.riding.filter(r => t === 'thu' && r.buyer === buyer).map(r => [r.p, r.n, true]));
  let i = 0, room = 1;
  for (const [p, trays, home] of all) {
    const per = DATA.perCart[PLANT[p].size];
    if (!per) { if (n) out[n - 1].push([p, trays, !!home]); continue; }
    for (let m = trays; m > 0;) {
      const fit = i === n - 1 ? m : Math.min(m, Math.floor(room * per + 1e-9));
      if (fit) out[i].push([p, fit, !!home]);
      room -= fit / per;
      m -= fit;
      if (m) { i++; room = 1; }
    }
  }
  return out;
}
const fetching = S => S.orders.filter(o => o.state === 'in').map(o => ({o, on: o.lines.map(l => [l.p, o.by === 'fetch' ? l.gets : l.fetch || 0, false]).filter(x => x[1])})).filter(x => x.on.length);
const dayOf = o => o.by === 'fetch' ? 'fri' : o.by;
// Everything on truck t that isn't right yet, by order.
function wrongs(S, t) {
  const out = [], todo = t === 'thu' ? jobs(S) : [];
  for (const o of S.orders) {
    const add = (kind, p) => out.push({kind, id: o.id, buyer: o.buyer, p});
    if (todo.some(j => j.id === o.id)) add('job');
    if (dayOf(o) !== t || dead(o) || o.state === 'gone') continue;
    if (o.state === 'late') add('late');
    if (o.want) add('want');
    if (BUYER[o.buyer].site && o.by === t && !S.site && o.lines.some(onTruck)) add('site');
    for (const l of o.lines) {
      if (l.twice && o.state === 'in') add('twice', l.p);
      if (l.wrote && o.state === 'in') add('wrote', l.p);
      if (!l.loaded && !l.settled && l.asked > l.gets) add('short', l.p);
    }
  }
  return out;
}
// Truck t from the nose to the door, last stop first, and who stands beside it without a cart on it.
function truckView(S, t) {
  const T = DATA.trucks[t], places = [], beside = [];
  for (const town of [...T.stops].reverse()) {
    for (const b of DATA.buyers.filter(x => x.town === town)) {
      const all = packed(S, t, b.id), o = S.orders.filter(x => x.buyer === b.id && (x.by === t || amounts(x, t).length)).pop();
      all.forEach((on, i) => places.push({town, buyer: b.id, id: o ? o.id : '', nth: i + 1, of: all.length, on, wrong: []}));
    }
    for (const [name, load] of Object.entries(T.others[town] || {})) places.push({town, name, on: Object.entries(load), wrong: []});
  }
  while (places.length < DATA.load) places.push({wrong: []});
  places.slice(DATA.load).forEach(c => c.wrong.push({kind: 'over'}));
  if (t === 'fri') for (const x of fetching(S)) beside.push({buyer: x.o.buyer, id: x.o.id, on: x.on, fetch: true, wrong: []});
  for (const o of S.orders) {
    if (dayOf(o) !== t || o.state === 'gone' || (o.state === 'off' && !o.seen)) continue;
    if (places.some(c => c.buyer === o.buyer) || beside.some(c => c.id === o.id)) continue;
    beside.push({buyer: o.buyer, id: o.id, on: o.state === 'in' ? o.lines.filter(onTruck).map(l => [l.p, onTruck(l), false]) : [], wrong: []});
  }
  for (const w of wrongs(S, t)) {
    const his = places.filter(c => c.buyer === w.buyer).concat(beside.filter(c => c.id === w.id));
    if (!his.length) beside.push(his[0] = {buyer: w.buyer, id: w.id, on: [], wrong: []});
    (his.find(c => w.p && c.on.some(x => x[0] === w.p)) || his[0]).wrong.push(w);
  }
  return {places, beside};
}
function notRight(S, t) {
  const v = truckView(S, t), n = a => a.filter(c => c.wrong.length).length;
  return {carts: n(v.places), beside: n(v.beside), changed: S.orders.filter(o => o.seen && dayOf(o) === t).length};
}
// Trays per plant and who they're for. Friday's takes in everybody who fetches.
function pullList(S, t) {
  const parts = {}, put = (p, who, n) => { if (n) (parts[p] = parts[p] || []).push([who, n]); };
  for (const o of S.orders) for (const [p, n] of amounts(o, t)) put(p, o.buyer, n);
  if (t === 'fri') for (const x of fetching(S)) for (const [p, n] of x.on) put(p, x.o.buyer, n);
  for (const P of DATA.plants) put(P.id, '', P.others[t]);
  return DATA.plants.filter(P => parts[P.id]).map(P => ({p: P.id, n: sum(parts[P.id].map(x => x[1])), parts: parts[P.id]}));
}

// ---------- answers ----------
// Late order: take = {plant: true} for what goes on the truck; the rest is fetched Friday.
function lateFit(S, o, take) {
  const a = o.lines.filter(l => take[l.p] && l.gets).map(l => [l.p, l.gets]);
  return {carts: carts(S, 'thu', {id: o.id, amounts: a}), his: whole(cartPart(a)), trays: sum(a.map(x => x[1]))};
}
function lateStart(S, o) {
  // What's on the cart already, then what they just asked more of, then the rest.
  const take = {}, more = l => marksOf(o).some(m => m.p === l.p && m.now > m.was) ? 1 : 0;
  for (const l of [...o.lines].sort((a, b) => (b.loaded || 0) - (a.loaded || 0) || more(b) - more(a))) {
    take[l.p] = true;
    if (lateFit(S, o, take).carts > DATA.load) take[l.p] = false;
  }
  return take;
}
function lateYes(S, id, take, fee) {
  const o = S.orders.find(x => x.id === id);
  o.state = 'in';
  o.fee = fee;
  o.answer = 'Ruthanne said yes.';
  delete o.seen;
  for (const l of o.lines) l.fetch = take[l.p] ? 0 : l.gets;
}
function lateNo(S, id) {
  const o = S.orders.find(x => x.id === id);
  o.state = 'no';
  o.fee = false;
  delete o.seen;
}
// A change to a loaded order. how: door (new trays by the door, dropped ones ride and come home),
// dig (dropped ones come off tonight), friday (extra trays fetched Friday), no.
function answerWant(S, id, how) {
  const o = S.orders.find(x => x.id === id), want = o.want;
  delete o.want;
  delete o.seen;
  if (how === 'no') { o.answer = 'Ruthanne said no. It goes as loaded.'; return; }
  const fresh = linesFrom(S, o.buyer, {q: want.q, typed: {}});
  const lines = [];
  for (const p of new Set([...o.lines.map(l => l.p), ...fresh.map(l => l.p)])) {
    const was = line(o, p) || {p, asked: 0, gets: 0};
    const now = fresh.find(l => l.p === p) || {p, asked: 0, gets: 0};
    const l = {...now, loaded: was.loaded || 0, settled: true};
    const more = now.gets - was.gets;
    l.fetch = Math.min(now.gets, (was.fetch || 0) + (how === 'friday' ? Math.max(0, more) : 0));
    if (more < 0) l.fetch = Math.max(0, (was.fetch || 0) + more);
    const spare = l.loaded - onTruck(l);
    if (how !== 'dig' && spare > 0) {
      S.riding.push({p, n: spare, buyer: o.buyer});
      l.loaded -= spare;
    }
    if (l.asked || l.loaded) lines.push(l);
  }
  o.lines = lines;
  o.note = want.note;
  o.changed = want.came;
  const added = lines.some(l => onTruck(l) > l.loaded);
  o.answer = {door: added ? 'Ruthanne said yes. The new trays ride by the door.' : 'Ruthanne said yes. What you dropped comes back with the truck.', dig: 'Ruthanne said yes. What you dropped comes off tonight.', friday: 'Ruthanne said yes. Fetch the extra here Friday from 7.'}[how];
  if (!lines.some(l => l.asked)) { o.state = 'off'; }
}
function wantAfter(S, o, how) {
  const T = copy(S), t = T.orders.find(x => x.id === o.id);
  answerWant(T, o.id, how);
  return {carts: carts(T, 'thu'), total: bill(t).total, lines: t.lines};
}
// theirs: the buyer said so on their own sheet, so it's marked for Ruthanne.
function setLine(S, id, p, trays, theirs) {
  const o = S.orders.find(x => x.id === id), l = line(o, p);
  if (theirs && l.asked !== trays) keepSeen(o);
  l.asked = l.gets = trays;
  delete l.twice;
  delete l.wrote;
  if (theirs) { o.quoted = bill(o).total; o.changed = DATA.now; }
}

// ---------- sharing out a short crop ----------
function shareRows(S, p) {
  return S.orders.filter(o => !dead(o) && line(o, p) && line(o, p).asked).map(o => {
    const l = line(o, p);
    return {id: o.id, buyer: o.buyer, asked: l.asked, gets: l.gets, settled: !!l.settled, pencil: l.pencil || 0,
      open: o.state !== 'gone' && !l.loaded, where: o.state === 'gone' ? 'gone Wednesday' : l.loaded ? 'loaded' : ''};
  });
}
const toShare = (S, p) => left(S, p) + sum(shareRows(S, p).filter(r => r.open).map(r => r.gets));
// The same part for everybody, in whole trays; leftover trays go to whoever was rounded down most.
function evenShare(have, asks) {
  const all = sum(asks);
  if (all <= have) return [...asks];
  const exact = asks.map(a => a * have / all), out = exact.map(Math.floor);
  const order = exact.map((x, i) => i).sort((a, b) => (exact[b] - out[b]) - (exact[a] - out[a]) || a - b);
  for (let i = 0; i < have - sum(exact.map(Math.floor)); i++) out[order[i]]++;
  return out;
}
function firstShare(have, asks) {
  return asks.map(a => { const n = Math.min(a, have); have -= n; return n; });
}
function settleShare(S, p, gets, pencil) {
  for (const o of S.orders) if (o.id in gets) {
    const l = line(o, p);
    l.gets = gets[o.id];
    l.settled = true;
    l.pencil = pencil ? l.asked - l.gets : 0;
    if (l.fetch) l.fetch = Math.min(l.fetch, l.gets);
  }
}
// After anything changes, numbers a buyer has open but hasn't sent follow what was settled.
function followDrafts(before, after, drafts) {
  for (const b of Object.keys(drafts)) {
    const d = drafts[b], was = draftOf(before, b), now = draftOf(after, b);
    for (const p of new Set([...Object.keys(was.q), ...Object.keys(now.q)])) {
      if ((d.q[p] || 0) === (was.q[p] || 0) && was.q[p] !== now.q[p]) { d.q[p] = now.q[p] || 0; delete d.typed[p]; }
    }
    if (d.by === was.by || !ways(after, b).includes(d.by)) d.by = now.by;
    if (d.note === was.note) d.note = now.note;
    if (d.site === was.site) d.site = now.site;
  }
}

// ---------- finding a plant ----------
const plain = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const many = w => /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|x|ch|sh|o)$/.test(w) ? w + 'es' : w + 's';
const withMany = s => plain(s).split(' ').map(w => `${w} ${w}s ${many(w)}`).join(' ') + ' ' + plain(s);
function finds(p, text) {
  const P = PLANT[p], all = withMany([P.common, P.latin, P.remark, ...P.also].join(' '));
  return plain(text).split(' ').every(w => all.includes(w));
}
// The other names that made it turn up, when its own names don't have the word.
function alsoFound(p, text) {
  const own = withMany(PLANT[p].common + ' ' + PLANT[p].latin), words = plain(text).split(' ').filter(w => w && !own.includes(w));
  return words.length ? PLANT[p].also.filter(a => words.some(w => withMany(a).includes(w))) : [];
}

// ---------- the page ----------
if (typeof document !== 'undefined') {
  let S = start(), drafts = {}, ui = {}, undo = null, said = '', lastBuyer = 'plank', lastTruck = 'thu', seen = {}, here = '', fresh = true;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const usd = c => '$' + (c / 100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
  const cultivar = p => { const m = /'(.+)'/.exec(PLANT[p].latin); return m ? `'${m[1]}'` : ''; };
  const name = p => esc((PLANT[p].common + ' ' + cultivar(p)).trim());
  const latin = p => esc(PLANT[p].latin.replace(/ '.+'/, ''));
  const unit = (p, n) => (PLANT[p].size === '10 in HB' ? 'pole' : 'tray') + (n === 1 ? '' : 's');
  const nt = (p, n) => `${n} ${unit(p, n)}`;
  const tr = n => `${n} tray${n === 1 ? '' : 's'}`;
  const ct = n => `${n} cart${n === 1 ? '' : 's'}`;
  const size = p => esc(DATA.sizes[PLANT[p].size === '1204' ? '1204' : ''] || PLANT[p].size);
  const small = p => PLANT[p].size === '1204' ? 'pack' : '';
  const draft = b => drafts[b] || (drafts[b] = draftOf(S, b));
  const find = id => S.orders.find(o => o.id === id);
  const truckName = t => t === 'fetch' ? 'fetches it Friday' : DATA.trucks[t].day + ' truck';
  const act = (label, what, more = '') => `<button type="button" data-act="${what}" ${more}>${label}</button>`;
  const dl = rows => `<dl class="narrow">${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`;
  const day = (iso, add) => new Date(Date.parse(iso + 'T12:00Z') + add * 864e5).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC'}).replace(',', '');

  const mark = m => `<span class="mark" data-mark="${m.p}">${m.sent === false ? 'Sent' : 'Was'} ${m.was}, now <b>${m.now}</b></span>`;
  const there = (t, town) => DATA.trucks[t].at && DATA.trucks[t].at[town] ? `about ${DATA.trucks[t].at[town]}` : '';

  // What one tray count means in the buyer's own terms.
  function means(p, n) {
    if (PLANT[p].size === '1204') return `${tr(n)}, ${n * 12} packs`;
    if (PLANT[p].size === '10 in HB') return `${nt(p, n)}, ${n * 5} baskets`;
    return `${tr(n)}, ${n * PLANT[p].per} plants`;
  }
  function getsLine(l) {
    if (l.gets >= l.asked) return '';
    const d = l.asked - l.gets;
    if (!l.settled) return `${l.gets} for now, ${d} short. Ruthanne shares it out.`;
    return `You get ${l.gets}, ${d} short.` + (l.pencil ? ` ${l.pencil} pencilled for next week, not billed.` : '');
  }
  function moneyRows(buyer, m, by, fee) {
    const b = BUYER[buyer], rows = [[tr(m.trays), usd(m.sub)]];
    if (m.off) rows.push([`${b.off}% off, ${b.offAt} trays or more`, '-' + usd(m.off)]);
    if (by !== 'fetch' && m.sub) rows.push([`Delivery${m.delivery ? `, none at $${DATA.freeAt}` : ''}`, m.delivery ? usd(m.delivery) : 'none']);
    if (fee) rows.push(['Late pull', usd(m.late)]);
    rows.push(['Total', `<b>${usd(m.total)}</b>`]);
    return dl(rows).replace('<dl class="', '<dl class="bill ');
  }
  function terms(buyer, by) {
    const b = BUYER[buyer];
    let s = b.pay;
    if (b.net) s = `Net ${b.net}, due ${day(DATA.trucks[by].date, b.net)}`;
    else if (b.card) s = `Card on file, charged when ${by === 'fetch' ? 'you fetch it' : 'the truck leaves'}`;
    else if (by === 'fetch') s = `${b.toby === 'cash' ? 'Cash' : 'Check'} when you fetch it`;
    return s + '.' + (b.noTags ? ' No tags.' : '');
  }

  // ---------- buyer: the sheet ----------
  const inPlants = (d, p) => p in d.count ? d.count[p] : d.plants;
  const markOf = (b, p) => sheetMarks(S, b, draft(b)).find(m => m.p === p);
  const sentOn = (b, p) => { const o = current(S, b); return !!o && !!((o.want ? o.want.q[p] : 0) || (line(o, p) || {}).asked); };
  function qtyOut(b, p) {
    const d = draft(b), n = d.q[p] || 0, m = markOf(b, p), was = m ? mark(m) + '. ' : '';
    if (!n) return was;
    const l = linesFrom(S, b, d).find(x => x.p === p), typed = d.typed[p];
    return `<span>${was}${typed && typed !== n * PLANT[p].per ? unit(p, 1) === 'pole' ? 'By the pole: ' : 'Full trays only: ' : ''}${means(p, n)}. ${l.gets < l.asked ? `<span class="less">${getsLine(l)}</span>` : ''}</span> <b class="sum">${usd(l.gets * cents(PLANT[p].price))}</b>`;
  }
  const qtyIn = (d, p) => inPlants(d, p) ? d.typed[p] || (d.q[p] || 0) * PLANT[p].per || '' : d.q[p] || '';
  // A question about one line, answered on that line.
  function askLine(b, p) {
    const o = current(S, b), l = o && !dead(o) && line(o, p);
    if (!l) return '';
    const id = `data-id="${o.id}" data-p="${p}"`;
    if (l.wrote) return `<div class="full"><p>You wrote ${esc(l.wrote)}. Packs or trays?</p><p class="does">${act('10 packs, so 1 full tray', 'line1', id)}${act('10 trays, 120 packs', 'line10', id)}</p></div>`;
    if (l.twice && !l.twice.said) return `<div class="full"><p>In twice: ${l.twice.n} by ${l.twice.first}, ${l.twice.n} by ${l.twice.then}.</p><p class="does">${act(`${l.twice.n} is right`, 'saidOnce', id)}${act(`I want ${l.twice.n * 2}`, 'line8', id)}</p></div>`;
    if (l.twice) return `<p class="full">You said ${l.twice.n}. The other ${l.twice.n} are on the truck until Ruthanne has them taken off.</p>`;
    return '';
  }
  // What's left. Next to a number of theirs: what's left besides it, theirs on hold used up first.
  function leftOut(b, p) {
    const d = draft(b), mine = d.q[p] > 0, o = current(S, b), was = (o && !dead(o) && line(o, p) || {gets: 0}).gets;
    const gets = mine ? linesFrom(S, b, d).find(l => l.p === p).gets : 0, held0 = held(S, p, b);
    const h = Math.max(0, held0 - Math.max(0, gets - was)), n = Math.max(0, left(S, p)) + held0 + was - gets - h;
    return `<b class="fig">${n}</b> <b>${mine ? 'besides yours' : 'left'}</b><span>${n > 0 ? '' : ', ask and it goes in the share-out'}${h ? `, ${h} held for you` : ''}</span>`;
  }
  function row(b, p) {
    const P = PLANT[p], d = draft(b), basket = P.size === '10 in HB';
    const each = P.price / (small(p) ? 12 : P.per), plants = inPlants(d, p);
    const words = basket ? ['poles', 'baskets'] : ['trays', 'plants'];
    const what = `<h3 id="n-${p}">${name(p)}</h3><p class="latin">${latin(p)}</p><p class="latin" data-also hidden></p><p class="remark">${esc(P.remark)}<span class="size">. ${esc(DATA.sizes[P.size].split(',')[0])}</span></p>`;
    if (P.wait) return `<li data-row="${p}"><div class="what">${what}</div></li>`;
    return `<li data-row="${p}"><div class="what">${what}
      <div class="have"><p class="left" id="l-${p}">${leftOut(b, p)}</p>
      <p class="price"><span><span class="fig">$${P.price.toFixed(2)}</span> a ${unit(p, 1)}</span> <span><span class="fig">$${each.toFixed(2)}</span> ${small(p) ? 'a pack' : 'each'}</span></p></div></div>
      <div class="num">${act('−', 'less', `data-p="${p}" aria-label="One ${unit(p, 1)} less, ${name(p)}"`)}
      <input type="text" inputmode="numeric" autocomplete="off" id="q-${p}" data-qty="${p}" aria-label="${name(p)}, ${words[+plants]}" aria-describedby="o-${p}" value="${qtyIn(d, p)}">
      ${act('+', 'more', `data-p="${p}" aria-label="One ${unit(p, 1)} more, ${name(p)}"`)}
      <span class="in">${words[+plants]}</span>${act(words[+!plants], 'count', `id="u-${p}" data-p="${p}" aria-label="Count ${name(p)} in ${words[+!plants]}"`)}
      ${act('None', 'none', `id="z-${p}" data-p="${p}" aria-label="No ${name(p)}" ${d.q[p] ? '' : 'hidden'}`)}</div>
      <output class="full" id="o-${p}" for="q-${p}">${qtyOut(b, p)}</output>${askLine(b, p)}</li>`;
  }
  function wayLine(b) {
    const B = BUYER[b], t = DATA.trucks[B.truck];
    if (t.state === 'gone') return `${t.day}'s truck to ${B.town} has gone. Fetch here Friday from 7, order by noon Thursday.`;
    if (t.state === 'loaded') return `Thursday's truck to ${B.town} closed at noon today. Ask Ruthanne, or fetch here Friday from 7.`;
    return `${t.day} truck, in ${B.town} ${there(B.truck, B.town)}. Cut-off is ${t.cut}.`;
  }
  const onSheet = (b, p) => !!draft(b).q[p] || sentOn(b, p);
  function sheetScreen(b) {
    const u = ui.list || (ui.list = {find: '', color: false}), rows = DATA.plants.map(p => p.id);
    const part = ps => ps.map(p => row(b, p)).join(''), o = current(S, b);
    const cols = `<p class="cols" aria-hidden="true">${['You want', 'Plant', 'How it is', 'Left', 'Price', 'Comes to'].map(x => `<span>${x}</span>`).join('')}</p>`;
    return `<section data-screen="sheet"><h1 tabindex="-1">${esc(BUYER[b].name)}, week of April 26</h1>
      <p>${o ? standing(b, o) : wayLine(b)}</p>
      <div class="narrow"><label for="find">Find a plant</label><input type="search" id="find" autocomplete="off" value="${esc(u.find)}"></div>
      <section data-size="mine"><h2>Your lines</h2>${cols}<ul id="mine">${part(rows.filter(p => onSheet(b, p)))}</ul></section>
      <div id="mid"><div id="sum">${sumBlock(b)}</div><div>${wayBlock(b)}</div><div class="went">${goneBlock(b)}</div></div>
      <div id="rest"><h2>The rest of the list</h2><p>Counted Monday, less what's gone since.</p>
      <label class="pick"><input type="checkbox" id="color" ${u.color ? 'checked' : ''}> In color now</label>${cols}</div>
      <p id="none" hidden>Not on this list. Ask Ruthanne.</p>
      ${Object.keys(DATA.sizes).map(z => `<section data-size="${esc(z)}"><h2>${esc(DATA.sizes[z])}</h2><ul>${part(rows.filter(p => PLANT[p].size === z && !onSheet(b, p)))}</ul></section>`).join('')}
      <div class="bar" id="bar">${barText(b)}</div></section>`;
  }
  function sift() {
    const u = ui.list, looking = !!plain(u.find);
    let any = false;
    for (const s of document.querySelectorAll('[data-size]')) {
      let some = false;
      for (const r of s.querySelectorAll('[data-row]')) {
        const p = r.dataset.row, ok = finds(p, u.find) && (!u.color || PLANT[p].color || s.dataset.size === 'mine');
        const also = looking ? alsoFound(p, u.find) : [], a = r.querySelector('[data-also]');
        a.hidden = !also.length;
        a.textContent = also.join(', ');
        r.hidden = !ok;
        some = some || ok;
      }
      s.hidden = !some;
      any = any || some;
    }
    $('none').hidden = any;
    $('mid').hidden = $('rest').hidden = looking;
  }
  // Changes the page while the thing under the thumb stays where it is.
  function still(el, change) {
    const top = el.getBoundingClientRect().top;
    change();
    if (el.isConnected) scrollBy(0, el.getBoundingClientRect().top - top);
  }
  // Lines with a number go up to the buyer's own, once the buyer is done with them.
  function place(b, el) {
    const at = DATA.plants.map(p => p.id), busy = el.closest('[data-row]');
    const move = [...document.querySelectorAll('[data-row]')].filter(r => r !== busy && onSheet(b, r.dataset.row) !== (r.parentNode.id === 'mine'));
    if (move.length) still(el, () => {
      for (const r of move) {
        const p = r.dataset.row, ul = onSheet(b, p) ? $('mine') : document.querySelector(`[data-size="${PLANT[p].size}"] ul`);
        ul.insertBefore(r, [...ul.children].find(x => at.indexOf(x.dataset.row) > at.indexOf(p)) || null);
      }
      sift();
    });
  }
  // Always in reach: trays, what they'll owe, Send, and which version Ruthanne has.
  function barText(b) {
    const d = draft(b), o = current(S, b), lines = linesFrom(S, b, d), at = standsAt(S, b, d);
    const m = money(b, d.by, lines, feeOn(b, lines)), want = sum(lines.map(l => l.asked)), short = under(d.by, lines);
    const when = !o ? '' : !o.want && !o.changed && /^phone/.test(o.how) ? `Wendell wrote it down ${o.came}.` : `Sent ${o.want ? o.want.came : o.changed || o.came}.`;
    const says = {'': 'Nothing ordered yet.', new: 'Not sent yet.', old: 'Your change is not sent yet.', asked: when + ' No answer yet.', late: when + ' No answer yet.', has: when}[at];
    const news = at === 'has' && o.quoted !== bill(o).total ? ` Was ${usd(o.quoted)} before she settled it.` : '';
    const go = at === 'new' || at === 'old', stop = !go || !lines.length ? '' : short ? `${usd(short)} short of the $${DATA.minimum} minimum.` : noSite(b, d, lines) ? 'Add a site address.' : '';
    const no = !go || stop || (at === 'new' && !lines.length);
    return `<p id="state" data-has="${at}">${says}${news}${stop ? ` <b>${stop}</b>` : ''}</p>
      <p class="owe">${m.trays < want ? `${tr(want)} asked, you get ${m.trays}` : tr(m.trays)} <b>${usd(m.total)}</b></p>
      ${act(at === 'old' && !lines.length ? 'Call it off' : 'Send', 'send', `id="send" aria-describedby="state" ${no ? 'disabled' : ''}`)}`;
  }

  function standing(b, o) {
    const B = BUYER[b];
    if (o.want) return `It's loaded, so Ruthanne has to agree to your change. Until then you have ${tr(bill(o).trays)}, ${usd(bill(o).total)}.`;
    if (o.state === 'late') return `Thursday's truck closed at noon. Yours came in ${o.changed || o.came}. If she says yes, it's in ${B.town} ${there('thu', B.town)}.`;
    if (o.state === 'no') return "Ruthanne said no to Thursday's truck. Fetch it here Friday from 7, send it by noon Thursday.";
    const fetch = o.lines.filter(l => l.fetch), n = sum(o.lines.map(onTruck));
    if (o.by === 'fetch') return 'Fetch it here Friday from 7. Change it until noon Thursday.';
    if (o.by === 'fri') return `On Friday's truck, in ${B.town} ${there('fri', B.town)}. Change it until noon Thursday.`;
    return `${o.answer ? o.answer + ' ' : ''}${tr(n)} on Thursday's truck, in ${B.town} ${there('thu', B.town)}. It's loaded, so Ruthanne has to agree to a change.` + (fetch.length ? ` Fetch here Friday from 7: ${fetch.map(l => `${l.fetch} ${name(l.p)}`).join(', ')}.` : '');
  }
  function feeOn(b, lines) {
    const o = current(S, b);
    return lines.length > 0 && (loadedOrder(o) ? !!o.fee : isLate(S, b, draft(b).by));
  }
  function sumBlock(b) {
    const d = draft(b), B = BUYER[b], o = current(S, b), lines = linesFrom(S, b, d), fee = feeOn(b, lines), m = money(b, d.by, lines, fee);
    if (!lines.length && !o) return '';
    const near = B.offAt && m.trays < B.offAt && m.trays >= B.offAt / 2 ? `<p>${tr(B.offAt - m.trays)} more and it's ${B.off}% off.</p>` : '';
    return `${moneyRows(b, m, d.by, fee)}${near}<p>${terms(b, d.by)}</p>` +
      (o && o.state !== 'no' && changed(S, b, d) ? `<p class="does">${act('Back to what I sent', 'drop')}</p>` : '') +
      (o && o.want ? `<p class="does">${act('Withdraw the change', 'unwant', `data-id="${o.id}"`)}</p>` : '');
  }
  function wayBlock(b) {
    const B = BUYER[b], d = draft(b), o = current(S, b), w = ways(S, b), t = DATA.trucks[B.truck];
    const pick = loadedOrder(o) ? '' : w.length < 2 ? '<h2>How you get it</h2><p>Fetch it here Friday from 7. No minimum, no delivery.</p>' : `<fieldset style="border:0;margin:0;padding:0"><legend><h2>How you get it</h2></legend>${w.map(k => `<label class="pick"><input type="radio" name="by" value="${k}" ${d.by === k ? 'checked' : ''}> ${k === 'fetch' ? 'Fetch it here Friday from 7. No minimum, no delivery.' : `${t.day} truck, in ${B.town} ${there(k, B.town)}.${t.state === 'loaded' ? ` Past the cut-off: late pull $${DATA.latePull}, if she says yes.` : ''}`}</label>`).join('')}</fieldset>`;
    const site = B.site && d.by !== 'fetch' ? `<h2><label for="site">Site address, ${B.town}</label></h2><p class="narrow"><input type="text" id="site" autocomplete="off" value="${esc(d.site)}"></p>` : '';
    return `${pick}${site}<h2><label for="note">Note to Ruthanne</label></h2><p class="narrow"><input type="text" id="note" autocomplete="off" value="${esc(d.note)}"></p>`;
  }
  function goneBlock(b) {
    return S.orders.filter(o => o.buyer === b && o.state === 'gone').map(o => {
      const m = bill(o), cover = o.lines.filter(l => PLANT[l.p].tender);
      return `<h2>Went out Wednesday morning</h2>
        ${cover.length ? `<p>Low tonight ${DATA.low}. Bring these in: ${cover.map(l => name(l.p)).join(', ')}.</p>` : ''}
        ${BUYER[b].carts ? `<p>You have ${BUYER[b].carts} of our carts. Toby needs them back.</p>` : ''}
        ${dl(o.lines.map(l => [`${nt(l.p, l.gets)} ${name(l.p)}${l.gets < l.asked ? `, asked ${l.asked}, your share` : ''}`, usd(l.gets * cents(PLANT[l.p].price))]))}
        ${moneyRows(b, m, o.by)}<p>${BUYER[b].card ? 'Charged to your card when the truck left.' : terms(b, o.by)}</p>`;
    }).join('');
  }

  // ---------- grower: one order ----------
  function stateWord(o) {
    if (o.want) return 'loaded, wants a change';
    if (o.state === 'late') return 'late, needs your answer';
    if (o.state === 'gone') return 'gone';
    if (o.state === 'no') return 'you said no';
    if (o.state === 'off') return 'called off';
    if (jobs(S).some(j => j.id === o.id)) return 'cart still to change';
    return o.by === 'thu' ? 'loaded' : 'not pulled yet';
  }
  const backTo = () => link(lastTruck === 'thu' ? '#/grower' : '#/grower/truck/' + lastTruck, `${DATA.trucks[lastTruck].day} truck`).replace('<a', '<a class="link"');
  // What they changed on this line, and why it isn't ticked.
  function lateWhy(o, l, take) {
    const m = marksOf(o).find(x => x.p === l.p), n = take[l.p] ? 0 : lateFit(S, o, {...take, [l.p]: true}).carts;
    const more = n - lateFit(S, o, take).carts;
    return (m ? `. ${mark(m)}` : '') + (n > DATA.load ? `. With it the truck is ${ct(n)}. ${PLANT[l.p].size === '#1' ? 'Tall pots, ' : ''}${DATA.perCart[PLANT[l.p].size]} to a cart, so ${l.gets} take ${more} more` : '');
  }
  function lateBlock(o) {
    const B = BUYER[o.buyer], u = ui.late || (ui.late = {take: lateStart(S, o), fee: true}), fit = lateFit(S, o, u.take);
    const on = o.lines.filter(l => l.loaded), a = on.map(l => [l.p, l.loaded]), room = Math.floor((whole(cartPart(a)) - cartPart(a)) * 25 + 1e-9);
    const rest = sum(o.lines.filter(l => !u.take[l.p]).map(l => l.gets)), over = fit.carts > DATA.load;
    return `<h2>Late. Cut-off was noon.</h2>
      <p>Thursday's truck has ${ct(carts(S, 'thu'))} on it and holds ${DATA.load}.${on.length ? ` ${on.map(l => `${l.loaded} ${name(l.p)}`).join(', ')} already on ${B.who}'s cart, room there for ${room} more flats.` : ''}</p>
      <p>Tick what goes Thursday. The rest is fetched here Friday from 7.</p>
      ${o.lines.filter(l => l.gets).map(l => `<label class="pick"><input type="checkbox" id="take-${l.p}" data-take="${l.p}" ${u.take[l.p] ? 'checked' : ''}> <span>${l.gets} ${name(l.p)}${l.loaded ? ', on the cart' : ''}${lateWhy(o, l, u.take)}</span></label>`).join('')}
      <p><b>Thursday ${tr(fit.trays)}, ${ct(fit.his)}. Friday ${tr(rest)}.</b><br>The truck comes to ${ct(fit.carts)}${over ? `, ${fit.carts - DATA.load} more than it holds` : ''}.</p>
      <label class="pick"><input type="checkbox" id="fee" ${u.fee ? 'checked' : ''}> Late pull, $${DATA.latePull}</label>
      <p>Comes to ${usd(money(o.buyer, o.by, o.lines, u.fee).total)}.</p>
      <p class="does">${act('Accept', 'lateYes', `data-id="${o.id}" ${over || !fit.trays ? 'disabled' : ''}`)}${act('Decline', 'lateNo', `data-id="${o.id}"`)}</p>`;
  }
  function wantBlock(o) {
    const B = BUYER[o.buyer], q = o.want.q, ids = DATA.plants.map(p => p.id).filter(p => (q[p] || 0) !== ((line(o, p) || {}).asked || 0));
    const more = ids.filter(p => (q[p] || 0) > ((line(o, p) || {}).asked || 0)), less = ids.filter(p => !more.includes(p));
    const door = wantAfter(S, o, 'door'), over = door.carts > DATA.load, id = `data-id="${o.id}"`;
    const got = p => (door.lines.find(l => l.p === p) || {gets: 0}).gets;
    return `<h2>Wants a change. It's loaded, ${DATA.where[B.town]}.</h2>
      <ul>${marksOf(o).map(m => `<li>${name(m.p)}. ${mark(m)}${m.now > m.was && got(m.p) < m.now ? `. There are only ${got(m.p)}` : ''}</li>`).join('')}</ul>
      <p>${usd(bill(o).total)} now, ${usd(door.total)} with the change.${over ? ` New trays make ${ct(door.carts)}, the truck holds ${DATA.load}.` : ''}</p>
      <p class="does">${over ? '' : act(more.length ? `Accept, new trays by the door${less.length ? ', the dropped ones come back' : ''}` : 'Accept, the dropped trays come back', 'want-door', id)}
      ${less.length && wantAfter(S, o, 'dig').carts <= DATA.load ? act('Accept, take them off tonight', 'want-dig', id) : ''}
      ${more.length ? act('Accept, but the extra is fetched here Friday', 'want-friday', id) : ''}
      ${act('Decline, it goes as loaded', 'want-no', id)}</p>`;
  }
  function growerOrder(id) {
    const o = find(id);
    if (!o) return truckScreen('thu');
    const B = BUYER[o.buyer], fee = o.state === 'late' && ui.late ? ui.late.fee : o.fee, m = money(o.buyer, o.by, o.lines, fee), marks = marksOf(o);
    lastBuyer = o.buyer;
    lastTruck = dayOf(o);
    const here = wrongs(S, 'thu').concat(wrongs(S, 'fri')).filter(w => w.id === o.id && !['late', 'want', 'short'].includes(w.kind));
    return `<section data-screen="grower-order"><p>${backTo()}</p><h1 tabindex="-1">${esc(B.name)}, ${B.town}</h1>
      <p>${B.who}. ${o.came}, ${esc(o.how)}${o.changed ? `. Changed ${o.changed}` : ''}. ${o.by === 'fetch' ? 'Fetches it Friday' : truckName(o.by)}, ${stateWord(o)}.</p>
      ${o.note ? `<p>Note: ${esc(o.note)}</p>` : ''}${B.site && o.by === 'thu' && S.site ? `<p>Site: ${esc(S.site)}</p>` : ''}
      ${o.want ? '' : changesOn(o)}${o.state === 'late' ? lateBlock(o) : ''}${o.want ? wantBlock(o) : ''}${here.map(bad).join('')}
      <h2>The order</h2><ul>${o.lines.filter(l => l.asked).map(l => { const k = marks.find(x => x.p === l.p); return `<li><b>${l.gets} ${name(l.p)}</b><p>${lineNote(l, o)}${usd(l.gets * cents(PLANT[l.p].price))}${k ? `. ${mark(k)}` : ''}</p>${l.gets < l.asked && o.state !== 'gone' ? `<a href="#/grower/share/${l.p}">${l.settled ? 'See the share-out' : 'Share it out'}</a>` : ''}</li>`; }).join('')}</ul>
      ${moneyRows(o.buyer, m, o.by, fee)}<p>${terms(o.buyer, o.by).replace('you fetch', B.who + ' fetches')}</p>
      ${o.state === 'gone' ? '' : `<p><a class="link" href="#/buyer/${o.buyer}">Change this order for ${B.who}</a></p>`}</section>`;
  }
  function lineNote(l, o) {
    const s = [size(l.p)];
    if (l.typed && l.typed !== l.asked * PLANT[l.p].per) s.push(`asked for ${l.typed} plants, full trays make ${l.asked * PLANT[l.p].per}`);
    if (l.gets < l.asked) s.push(`asked ${l.asked}`);
    if (l.pencil) s.push(`${l.pencil} pencilled for next week`);
    if (l.fetch) s.push(l.fetch === l.gets ? 'fetched Friday' : `${l.fetch} fetched Friday`);
    if (o.by === 'thu' && o.state === 'in' && onTruck(l) > (l.loaded || 0)) s.push(`${onTruck(l) - (l.loaded || 0)} still to pull`);
    return esc(s.join(', ')) + '. ';
  }

  // ---------- grower: share-out ----------
  function shareScreen(p) {
    if (!PLANT[p]) return truckScreen('thu');
    const rows = shareRows(S, p), open = rows.filter(r => r.open), shut = rows.filter(r => !r.open), have = toShare(S, p);
    const u = ui.share && ui.share.p === p ? ui.share : (ui.share = {p, gets: Object.fromEntries(open.map(r => [r.id, r.gets])), pencil: open.some(r => r.pencil || !r.settled)});
    const over = have - sum(Object.values(u.gets)), asked = sum(open.map(r => r.asked));
    const who = r => `<a href="#/grower/order/${r.id}">${esc(BUYER[r.buyer].name)}</a>`;
    return `<section data-screen="share"><h1 tabindex="-1">${name(p)}, share-out</h1>
      <p class="big">${have} to share, ${asked} asked for</p>
      ${open.length ? `<ul>${open.map(r => `<li>${who(r)}<p>Asked ${r.asked}. ${u.gets[r.id] === r.asked ? 'Gets it all' : `Gets ${Math.round(100 * u.gets[r.id] / r.asked)}%`}</p><div class="qty"><span id="g-${r.id}">Gets</span>
        ${act('−', 'shareLess', `id="less-${r.id}" data-id="${r.id}" aria-label="One less for ${esc(BUYER[r.buyer].name)}" ${u.gets[r.id] ? '' : 'disabled'}`)}<b class="n">${u.gets[r.id]}</b>
        ${act('+', 'shareMore', `id="more-${r.id}" data-id="${r.id}" aria-label="One more for ${esc(BUYER[r.buyer].name)}" ${u.gets[r.id] < r.asked ? '' : 'disabled'}`)}</div></li>`).join('')}</ul>
      <p><b>${over < 0 ? `${-over} more than there is` : over ? `${over} not given out` : 'All given out'}</b></p>
      <p class="does">${open.length > 1 ? act('Same share for everybody', 'shareEven') + act('First asked, first served', 'shareFirst') : ''}</p>
      <label class="pick"><input type="checkbox" id="pencil" ${u.pencil ? 'checked' : ''}> Pencil what's missing for next week, not billed</label>
      <p class="does">${act('Save the share-out', 'shareSettle', over < 0 ? 'disabled' : '')}</p>` : '<p>Nobody left to share with.</p>'}
      <h2>Already out of the ${PLANT[p].ready}</h2>${dl(shut.map(r => [`${esc(BUYER[r.buyer].name)}, ${r.where}${r.gets < r.asked ? `, asked ${r.asked}` : ''}`, r.gets]).concat(others(p) ? [['Other orders', others(p)]] : [], S.pad[p] ? [["Wendell's pad", S.pad[p]]] : []))}</section>`;
  }

  // ---------- grower: the truck ----------
  function wrongText(w) {
    if (w.kind === 'over') return '<p><b>No place on the truck</b></p>';
    const o = find(w.id), who = BUYER[o.buyer].who, l = w.p && line(o, w.p), k = `data-id="${o.id}" data-p="${w.p || ''}"`;
    const go = `<a class="link" href="#/grower/order/${o.id}">Answer ${who}</a>`;
    if (w.kind === 'late') return `<p><b>Late, ${o.changed || o.came}</b><br>Wants ${o.lines.filter(x => x.gets > (x.loaded || 0)).map(x => `${x.gets - (x.loaded || 0)} ${name(x.p)}`).join(', ') || 'what\'s on it'}</p>${go}`;
    if (w.kind === 'want') return `<p><b>Wants a change</b>${marksOf(o).map(m => `<br>${name(m.p)}. ${mark(m)}`).join('')}</p>${go}`;
    if (w.kind === 'job') {
      const j = jobs(S).find(x => x.id === o.id), say = a => a.map(x => `${Math.abs(x.n)} ${name(x.p)}`).join(', ');
      return `<p>${j.on.length ? `<b>Put on</b> ${say(j.on)}. ` : ''}${j.off.length ? `<b>Take off</b> ${say(j.off)}.` : ''}</p><p class="does">${act('Done', 'jobDone', k)}</p>`;
    }
    if (w.kind === 'site') return `<p><b><label for="where">No site address</label></b></p><input type="text" id="where" autocomplete="off"><p class="does">${act('Save address', 'site')}</p>`;
    if (w.kind === 'twice') return `<p><b>${name(w.p)} twice</b><br>${l.twice.n} by ${l.twice.first}, ${l.twice.n} by ${l.twice.then}.${l.twice.said ? ` ${who} says ${l.twice.n}.` : ''}</p><p class="does">${act(`Take ${l.twice.n} off`, 'line4', k)}${act(`Leave all ${l.asked}`, 'line8', k)}</p>`;
    if (w.kind === 'wrote') return `<p><b>${who} wrote ${esc(l.wrote)}</b><br>A full tray is 12 packs.</p><p class="does">${act('1 tray', 'line1', k)}${act('10 trays', 'line10', k)}</p>`;
    return `<p><b>${name(w.p)} short</b><br>Asked ${l.asked}, gets ${l.gets} for now.</p><a class="link" href="#/grower/share/${w.p}">Share it out</a>`;
  }
  // What they changed since she last looked, with a tap to say she's seen it.
  function changesOn(o) {
    if (!o.seen) return '';
    const ms = marksOf(o), way = !isNew(o) && o.seen.by !== o.by ? `Was on ${o.seen.by === 'fetch' ? 'fetching' : `${DATA.trucks[o.seen.by].day}'s truck`}, now ${o.by === 'fetch' ? 'fetching' : `${DATA.trucks[o.by].day}'s truck`}` : '';
    const what = isNew(o) ? [`New, ${o.came}`] : [o.state === 'off' ? 'Called it off' : `Changed ${o.changed || DATA.now}`, way].filter(x => x).concat(ms.map(m => `${name(m.p)}. ${mark(m)}`));
    return `<p>${what.join('<br>')}</p><p class="does">${act('Mark as seen', 'gotIt', `data-id="${o.id}"`)}</p>`;
  }
  const loadList = on => on.length ? `<ul class="load">${on.map(([p, n, home]) => `<li><b class="fig">${n}</b> <span>${name(p)}${home ? ', comes back' : ''}</span></li>`).join('')}</ul>` : '';
  function cartText(c, t, first) {
    const B = BUYER[c.buyer], o = c.id && find(c.id), T = DATA.trucks[t];
    let pay = '';
    if (first && o && (o.state === 'in' || o.state === 'late') && t !== 'wed') pay = c.fetch
      ? o.by === 'fetch' ? `${usd(bill(o).total)}. ${terms(o.buyer, 'fetch').replace('you fetch', B.who + ' fetches')}` : `On Thursday's bill, ${usd(bill(o).total)}`
      : B.toby && o.state === 'in' ? `${B.toby === 'cash' ? 'Cash' : 'Check'} ${usd(bill(o).total)} to Toby` : '';
    const top = `<h2 class="tape">${o ? `<a class="link" href="#/grower/order/${c.id}">${B.who}</a>` : B.who}</h2><p>${esc(B.name)}${c.fetch ? '' : `, ${`${B.town} ${there(t, B.town)}`.trim()}`}${c.of > 1 ? `. Cart ${c.nth} of ${c.of}` : ''}</p>`;
    const extra = first && o ? (o.note && t !== 'wed' && dayOf(o) === t ? `<p>Note: ${esc(o.note)}</p>` : '') + (B.site && S.site && !c.fetch ? `<p>${esc(S.site)}</p>` : '') + (o.state === 'no' ? '<p>You said no.</p>' : '') + (t === 'wed' && B.carts ? `<p>Has ${B.carts} of our carts.</p>` : '') : '';
    return `${top}${c.wrong.map(bad).join('')}${first && o && !o.want && dayOf(o) === t ? changesOn(o) : ''}${loadList(c.on)}${pay ? `<p>${pay}</p>` : ''}${extra}`;
  }
  const bad = w => `<div class="bad">${wrongText(w)}</div>`;
  // A cart as it stands: five shelves filled from the bottom, a tray as wide as its size takes, baskets hung at the top.
  function drawn(c) {
    const shelves = [[], [], [], [], []], hung = [];
    let i = 0, room = 100;
    for (const [p, n, home] of c.on || []) for (let k = 0; k < n; k++) {
      const per = DATA.perCart[PLANT[p].size], w = per ? 500 / per : 0, how = `${c.wrong.some(x => x.p === p) ? 'ask' : ''}${home ? ' home' : ''}`;
      if (!per) { hung.push(`<i class="${how}"></i>`); continue; }
      if (room < w - .1 && i < 4) { i++; room = 100; }
      shelves[i].push(`<i class="${how}" style="width:${w.toFixed(1)}%"></i>`);
      room -= w;
    }
    return `<span class="shelves" aria-hidden="true">${hung.length ? `<span class="hung">${hung.join('')}</span>` : ''}${shelves.reverse().map(x => `<span>${x.join('')}</span>`).join('')}</span>`;
  }
  const CAB = '<svg class="cab" viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M100 158H6V82L30 6H100"/><path d="M26 80L43 26H80V80Z"/></svg>';
  function truckScreen(t) {
    const T = DATA.trucks[t], v = truckView(S, t), not = notRight(S, t), n = carts(S, t), list = pullList(S, t);
    const wrong = [not.carts && `${ct(not.carts)} to fix`, not.beside && `${not.beside} to fix beside it`].filter(x => x).join(', ') || 'nothing to fix';
    const at = i => i === 0 ? ', nose' : i === DATA.load - 1 ? ', door' : i >= DATA.load ? ', left over' : '';
    const whose = c => c.buyer ? BUYER[c.buyer].who : c.name;
    const cart = (c, i) => `<li class="${c.town ? 'cart' : 'space'}${c.wrong.length ? ' wrong' : ''}${i >= DATA.load ? ' over' : ''}" data-cart="${c.buyer || c.name || ''}"><p class="nr">${i + 1}<span>${at(i)}</span></p>${c.town ? `<p class="tape" aria-hidden="true">${whose(c)}</p>${act('', 'cart', `data-nr="${i}" aria-label="${whose(c)}, cart ${i + 1}"`)}` : '<p class="hide">empty</p>'}${c.town ? drawn(c) : ''}</li>`;
    const towns = v.places.reduce((a, c) => { const z = a[a.length - 1]; if (z && z.town === c.town) z.n++; else a.push({town: c.town, n: 1}); return a; }, []);
    const open = v.places.map((c, i) => ({c, i})).filter(x => x.c.buyer || x.c.wrong.length || x.i === ui.cart).sort((x, y) => (y.c.wrong.length > 0) - (x.c.wrong.length > 0));
    const card = (c, nr, i) => `<li ${nr ? `id="cart-${i}" ` : ''}class="open${c.wrong.length ? ' wrong' : ''}" ${nr ? 'data-open' : 'data-beside'}="${c.buyer || ''}">${nr}${c.buyer ? cartText(c, t, !nr || c.nth === 1) : `<h2 class="tape">${c.name}</h2><p>${`${c.town} ${there(t, c.town)}`.trim()}</p>${c.wrong.map(bad).join('')}${loadList(c.on)}`}</li>`;
    const rest = p => Object.values(T.others).flatMap(x => Object.entries(x)).filter(x => x[1][p]).map(x => `${x[0]} ${x[1][p]}`);
    return `<section data-screen="truck" data-truck="${t}"><div class="top"><h1 tabindex="-1">${T.day} truck${t === 'wed' ? ', gone and back' : `: <span${wrong === 'nothing to fix' ? '' : ' class="not"'}>${wrong}</span>${not.changed ? `, ${not.changed} changed` : ''}`}</h1>
      <p>${ct(n)}${t === 'wed' ? '' : n > DATA.load ? `, ${n - DATA.load} too many` : n < DATA.load ? `, ${DATA.load - n} place${DATA.load - n === 1 ? '' : 's'} free` : ', every place taken'}.${t === 'wed' ? '' : ` Leaves ${T.leaves}.`}${t === 'thu' ? ` Low tonight ${DATA.low}, tender plants are inside.` : t === 'fri' ? ` Cut-off ${T.cut}, pull 12 to 4.` : ''}</p></div>
      <div class="rig" style="--carts:${v.places.length}">${CAB}<ol class="truck">${v.places.map(cart).join('')}</ol>
      <p class="towns" aria-hidden="true">${towns.map(z => `<span style="grid-column:span ${z.n}">${z.town ? `${z.town} ${T.at && T.at[z.town] || ''}` : ''}</span>`).join('')}</p></div>
      <div class="under"><div>${open.length ? `<ul class="opened">${open.map(x => card(x.c, `<p class="nr">Cart ${x.i + 1}${at(x.i)}</p>`, x.i)).join('')}</ul>` : ''}
      ${t === 'fri' ? `<h2>Beside the truck, fetching from 7</h2>${v.beside.length ? '' : '<p>Nobody yet.</p>'}` : v.beside.length ? '<h2>Not on a cart</h2>' : ''}
      ${v.beside.length ? `<ul class="opened">${v.beside.map(c => card(c, '')).join('')}</ul>` : ''}</div>
      <div class="pull"><h2>${t === 'fri' ? 'Pull list, truck and fetchers' : t === 'wed' ? 'What was on it' : "What's on it"}</h2>
      <table data-pull><thead><tr><th>Plant</th><th>Size</th><th class="n">Trays</th></tr></thead><tbody>${list.map(x => `<tr data-plant="${x.p}"><td>${name(x.p)}<br><small>${x.parts.flatMap(([b, k]) => b ? `${BUYER[b].who} ${k}` : rest(x.p)).join(', ')}</small></td><td>${size(x.p)}</td><td class="n"><b>${x.n}</b></td></tr>`).join('')}</tbody></table>
      ${t === 'wed' ? '' : `<p><a class="link" href="#/grower/truck/wed">Wednesday's truck</a></p>`}</div></div></section>`;
  }

  // ---------- grower: the count ----------
  function countScreen() {
    return `<section data-screen="count"><h1 tabindex="-1">The count</h1><p>If Wendell sold any, take them off here.</p>
      ${Object.keys(DATA.sizes).map(z => `<h2>${esc(DATA.sizes[z])}</h2><ul>${DATA.plants.filter(P => P.size === z).map(P => {
        const p = P.id, n = left(S, p), pad = S.pad[p] || 0, short = shareRows(S, p).some(r => r.gets < r.asked);
        if (P.wait) return `<li><b>${name(p)}</b><p>${P.ready} growing. ${esc(P.remark)}</p></li>`;
        return `<li class="row"><div><b>${name(p)}</b><p>${P.ready} counted, <b>${n} left</b></p>${short ? `<a class="link" href="#/grower/share/${p}">Share-out</a>` : ''}</div><p id="w-${p}">Wendell sold</p>
          <div class="qty"><span></span>${act('−', 'padLess', `id="pl-${p}" data-p="${p}" aria-label="Wendell sold one less, ${name(p)}" ${pad ? '' : 'disabled'}`)}<b class="n">${pad}</b>${act('+', 'padMore', `id="pm-${p}" data-p="${p}" aria-label="Wendell sold one more, ${name(p)}" ${n > 0 ? '' : 'disabled'}`)}</div></li>`;
      }).join('')}</ul>`).join('')}</section>`;
  }

  // ---------- putting it on the page ----------
  function where() {
    const [, side, a, b] = location.hash.split('/');
    if (['#order', '#own-prices', '#the-last-trays'].includes(location.hash)) return {side: 'buyer', buyer: 'plank'};
    if (side === 'buyer') return {side, buyer: BUYER[a] ? a : 'plank'};
    if (['order', 'share', 'count'].includes(a)) return {side: 'grower', page: a, id: b};
    return {side: 'grower', page: 'truck', id: b === 'fetch' ? 'fri' : DATA.trucks[b] ? b : 'thu'};
  }
  const link = (to, text, on) => `<a href="${to}" ${on ? 'aria-current="page"' : ''}>${text}</a>`;
  function draw() {
    const w = where(), focus = document.activeElement && document.activeElement.id;
    if (w.side === 'buyer') lastBuyer = w.buyer;
    if (w.page === 'truck') lastTruck = w.id;
    $('main').innerHTML = w.side === 'buyer' ? sheetScreen(w.buyer)
      : w.page === 'order' ? growerOrder(w.id) : w.page === 'share' ? shareScreen(w.id) : w.page === 'count' ? countScreen() : truckScreen(w.id);
    $('sides').innerHTML = link('#/grower', "Grower's side", w.side === 'grower') + link(`#/buyer/${lastBuyer}`, "Buyer's side", w.side === 'buyer') +
      (w.side === 'buyer' ? `<label for="who"><span>Looking as</span></label><select id="who">${DATA.buyers.map(b => `<option value="${b.id}" ${b.id === w.buyer ? 'selected' : ''}>${b.who}, ${b.town}</option>`).join('')}</select>` : '');
    const tab = (t, to) => { const on = w.page === 'truck' && w.id === t, bad = notRight(S, t), n = bad.carts + bad.beside; return link(to, DATA.trucks[t].day + (on ? '' : (n ? `, <span class="not">${n} to fix</span>` : '') + (bad.changed ? `, ${bad.changed} changed` : '')), on); };
    $('firm').textContent = DATA.firm;
    $('me').innerHTML = `<span class="wide">Signed in: </span>${w.side === 'buyer' ? `${BUYER[w.buyer].who}<span class="wide">, ${esc(BUYER[w.buyer].name)}</span>` : DATA.me}`;
    $('pages').hidden = w.side === 'buyer';
    $('pages').innerHTML = w.side === 'buyer' ? '' : tab('thu', '#/grower') + tab('fri', '#/grower/truck/fri') + link('#/grower/count', 'The count', w.page === 'count');
    $('said').innerHTML = said ? `${said} ${undo ? act('Undo', 'undo') : ''}` : '';
    document.title = `${document.querySelector('h1').textContent} - Trayful`;
    if (w.side === 'buyer') sift();
    if (focus && $(focus) && !$(focus).disabled) $(focus).focus({preventScroll: true});
  }
  // One change to the week. The other side reads the same week, so it sees it straight away.
  function commit(text, change, canUndo) {
    const before = copy(S);
    change();
    followDrafts(before, S, drafts);
    undo = canUndo ? before : null;
    said = text;
    ui = {list: ui.list};
    draw();
    if (document.activeElement === document.body) document.querySelector('h1').focus({preventScroll: true});
  }
  // Back to what was sent, still counting the way they count.
  function forget(b) {
    const count = draft(b).count;
    delete drafts[b];
    draft(b).count = count;
  }
  const home = () => { fresh = 'keep'; location.hash = lastTruck === 'thu' ? '#/grower' : '#/grower/truck/' + lastTruck; };
  function hush() { said = ''; undo = null; $('said').innerHTML = ''; }
  function total(b) {
    hush();
    $('sum').innerHTML = sumBlock(b);
    $('bar').innerHTML = barText(b);
  }
  function setQty(b, p, trays, typed) {
    const d = draft(b);
    d.q[p] = Math.max(0, Math.min(999, trays));
    if (typed) d.typed[p] = typed; else delete d.typed[p];
    still($('q-' + p), () => {
      $('o-' + p).innerHTML = qtyOut(b, p);
      $('l-' + p).innerHTML = leftOut(b, p);
      $('z-' + p).hidden = !d.q[p];
      total(b);
    });
  }

  document.addEventListener('click', e => {
    if (e.target.closest('a')) { fresh = true; return; }
    const w = where(), t = e.target.closest('[data-act]');
    if (w.side === 'buyer') place(w.buyer, e.target);
    if (!t) return;
    const a = t.dataset.act, id = t.dataset.id, p = t.dataset.p, o = id && find(id), who = o && BUYER[o.buyer].who, grower = w.side === 'grower';
    if (a === 'cart') {
      if (!$('cart-' + t.dataset.nr)) { ui.cart = +t.dataset.nr; draw(); }
      const c = $('cart-' + t.dataset.nr), r = c.getBoundingClientRect();
      c.tabIndex = -1;
      c.focus({preventScroll: true});
      c.addEventListener('blur', () => c.removeAttribute('tabindex'), {once: true});
      if (r.top < 0 || r.bottom > innerHeight) c.scrollIntoView();
    } else if (a === 'less' || a === 'more') {
      setQty(w.buyer, p, (draft(w.buyer).q[p] || 0) + (a === 'more' ? 1 : -1));
      $('q-' + p).value = qtyIn(draft(w.buyer), p);
    } else if (a === 'none') {
      setQty(w.buyer, p, 0);
      $('q-' + p).value = '';
      $('q-' + p).focus({preventScroll: true});
    } else if (a === 'count') {
      const d = draft(w.buyer), plants = !inPlants(d, p), r = t.closest('[data-row]');
      d.count[p] = plants;
      if (!plants) delete d.typed[p];
      r.outerHTML = row(w.buyer, p);
      sift();
      $('u-' + p).focus({preventScroll: true});
    } else if (a === 'send') {
      const was = current(S, w.buyer), ask = loadedOrder(was) || isLate(S, w.buyer, draft(w.buyer).by);
      commit(ask ? 'Sent. Ruthanne will answer.' : 'Sent.', () => { send(S, w.buyer, draft(w.buyer)); });
      forget(w.buyer);
      draw();
      document.querySelector('h1').focus({preventScroll: true});
    } else if (a === 'drop') { forget(w.buyer); draw(); }
    else if (a === 'unwant') commit('Change withdrawn.', () => { delete o.want; });
    else if (a === 'saidOnce') commit(`Sent: you want ${line(o, p).twice.n}.`, () => { line(o, p).twice.said = true; });
    else if (/^line\d+$/.test(a)) {
      const n = +a.slice(4);
      commit(grower ? `${who}: ${n} ${name(p)}.` : `Sent: ${n} ${name(p)}.`, () => setLine(S, id, p, n, !grower), grower);
    } else if (a === 'lateYes') { const u = ui.late; commit(`${who}'s order is accepted.`, () => lateYes(S, id, u.take, u.fee), true); home(); }
    else if (a === 'lateNo') { commit(`${who}'s order is declined.`, () => lateNo(S, id), true); home(); }
    else if (a.startsWith('want-')) { commit(`Your answer went to ${who}.`, () => answerWant(S, id, a.slice(5)), true); home(); }
    else if (a === 'jobDone') commit(`${esc(BUYER[o.buyer].name)}'s cart is done.`, () => jobDone(S, id), true);
    else if (a === 'gotIt') commit(`${who}'s change is marked as seen.`, () => gotIt(S, id), true);
    else if (a === 'site') { const at = $('where').value.trim(); if (at) commit('Address saved.', () => { S.site = at; }, true); else $('where').focus(); }
    else if (a === 'undo') { const back = undo; commit('', () => { S = back; }); }
    else if (a === 'padLess' || a === 'padMore') commit('', () => { S.pad[p] = (S.pad[p] || 0) + (a === 'padMore' ? 1 : -1); });
    else if (a.startsWith('share')) {
      const u = ui.share, open = shareRows(S, u.p).filter(r => r.open);
      if (a === 'shareSettle') { commit(`${name(u.p)} share-out saved.`, () => settleShare(S, u.p, u.gets, u.pencil), true); home(); return; }
      if (a === 'shareLess') u.gets[id]--;
      if (a === 'shareMore') u.gets[id]++;
      const split = {shareEven: evenShare, shareFirst: firstShare}[a];
      if (split) split(toShare(S, u.p), open.map(r => r.asked)).forEach((n, i) => { u.gets[open[i].id] = n; });
      draw();
    }
  });
  document.addEventListener('input', e => {
    const t = e.target, w = where();
    if (t.dataset.qty) {
      const p = t.dataset.qty, n = parseInt(t.value.replace(/\D/g, ''), 10) || 0, per = PLANT[p].per;
      if (inPlants(draft(w.buyer), p)) setQty(w.buyer, p, Math.ceil(Math.min(n, 999 * per) / per), n); else setQty(w.buyer, p, n);
    } else if (t.id === 'find') { ui.list.find = t.value; sift(); }
    else if (t.id === 'note' || t.id === 'site') still(t, () => {
      draft(w.buyer)[t.id] = t.value;
      total(w.buyer);
    });
  });
  document.addEventListener('change', e => {
    const t = e.target, w = where();
    if (t.id === 'who') { fresh = true; location.hash = `#/buyer/${t.value}`; }
    else if (t.id === 'color') { ui.list.color = t.checked; sift(); }
    else if (t.name === 'by') { draft(w.buyer).by = t.value; hush(); draw(); const r = document.querySelector(`[name=by][value=${t.value}]`); if (r) r.focus({preventScroll: true}); }
    else if (t.dataset.take) { ui.late.take[t.dataset.take] = t.checked; draw(); }
    else if (t.id === 'fee') { ui.late.fee = t.checked; draw(); }
    else if (t.id === 'pencil') ui.share.pencil = t.checked;
    else if (t.dataset.qty) t.value = qtyIn(draft(w.buyer), t.dataset.qty);
  });
  document.addEventListener('keyup', e => { if (e.key === 'Tab' && where().side === 'buyer') place(where().buyer, e.target); });
  addEventListener('scroll', () => { seen[here] = scrollY; }, {passive: true});
  addEventListener('hashchange', () => {
    if (fresh !== 'keep') { said = ''; undo = null; }
    ui = {list: ui.list};
    const to = fresh ? 0 : seen[location.hash] || 0;
    here = location.hash;
    draw();
    scrollTo(0, to);
    if (fresh) document.querySelector('h1').focus({preventScroll: true});
    fresh = false;
  });
  document.documentElement.style.overflowAnchor = 'none';
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  here = location.hash;
  fresh = false;
  draw();
}
