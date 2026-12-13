// Android's recorder writes "fragmented" MP4 with no total length, so galleries and WhatsApp
// show 1-2 seconds. This rewrites it as an ordinary MP4. Frames are copied, not re-encoded.
const str = (b, o, n = 4) => String.fromCharCode(...b.subarray(o, o + n));
const dv = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);

function boxes(b, start = 0, end = b.length) {
  const v = dv(b), out = [];
  for (let o = start; o + 8 <= end;) {
    let size = v.getUint32(o), head = 8;
    if (size === 1) { size = Number(v.getBigUint64(o + 8)); head = 16; } else if (size === 0) size = end - o;
    if (size < head || o + size > end) break; // an unfinished last box is ignored
    out.push({ type: str(b, o + 4), start: o, body: o + head, end: o + size });
    o += size;
  }
  return out;
}
const kids = (b, box, type) => boxes(b, box.body, box.end).filter((x) => x.type === type);
const kid = (b, box, ...path) => path.reduce((at, type) => at && kids(b, at, type)[0], box);

function box(type, ...parts) {
  const size = 8 + parts.reduce((n, p) => n + p.length, 0), out = new Uint8Array(size);
  dv(out).setUint32(0, size);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  let o = 8; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
function words(...values) {
  const out = new Uint8Array(values.length * 4), v = dv(out);
  values.forEach((x, i) => v.setUint32(i * 4, x >>> 0));
  return out;
}
const runs = (list) => list.reduce((out, x) => {
  const last = out[out.length - 1];
  if (last && last[1] === x) last[0]++; else out.push([1, x]);
  return out;
}, []);

function parse(b) {
  const top = boxes(b), moov = top.find((x) => x.type === 'moov');
  if (!moov) throw new Error('no moov');
  const v = dv(b), tracks = new Map();
  for (const trak of kids(b, moov, 'trak')) {
    const tkhd = kid(b, trak, 'tkhd'), mdhd = kid(b, trak, 'mdia', 'mdhd'), stsd = kid(b, trak, 'mdia', 'minf', 'stbl', 'stsd');
    const id = v.getUint32(tkhd.body + (b[tkhd.body] ? 20 : 12));
    tracks.set(id, { trak, tkhd, mdhd, stsd, timescale: v.getUint32(mdhd.body + (b[mdhd.body] ? 20 : 12)), codec: str(b, stsd.body + 12), samples: [], chunks: [], trex: {} });
  }
  const mvex = kid(b, moov, 'mvex');
  if (mvex) for (const t of kids(b, mvex, 'trex')) {
    const track = tracks.get(v.getUint32(t.body + 4));
    if (track) track.trex = { duration: v.getUint32(t.body + 12), size: v.getUint32(t.body + 16), flags: v.getUint32(t.body + 20) };
  }
  return { top, v, tracks };
}

export async function codecsOf(blob) {
  try {
    const head = new Uint8Array(await blob.slice(0, 65536).arrayBuffer());
    return [...parse(head).tracks.values()].map((t) => t.codec).join('+');
  } catch { return ''; }
}

function readFragments(b, { top, v, tracks }, order) {
  for (const moof of top.filter((x) => x.type === 'moof')) {
    let prevEnd = moof.start;
    for (const traf of kids(b, moof, 'traf')) {
      const tfhd = kid(b, traf, 'tfhd'), flags = v.getUint32(tfhd.body) & 0xffffff;
      const track = tracks.get(v.getUint32(tfhd.body + 4));
      let p = tfhd.body + 8;
      const next = () => { const x = v.getUint32(p); p += 4; return x; };
      let base = flags & 0x020000 ? moof.start : prevEnd;
      if (flags & 1) { base = Number(v.getBigUint64(p)); p += 8; }
      if (flags & 2) next();
      const def = { ...track.trex };
      if (flags & 8) def.duration = next();
      if (flags & 16) def.size = next();
      if (flags & 32) def.flags = next();
      const tfdt = kid(b, traf, 'tfdt');
      if (tfdt) {
        const time = b[tfdt.body] ? Number(v.getBigUint64(tfdt.body + 4)) : v.getUint32(tfdt.body + 4);
        const last = track.samples[track.samples.length - 1];
        if (!last) track.first = time;
        else if (time > last.dts) { last.duration = time - last.dts; } // keep sound and picture in step
        track.clock = time;
      }
      let at = base;
      for (const trun of kids(b, traf, 'trun')) {
        const f = v.getUint32(trun.body) & 0xffffff, count = v.getUint32(trun.body + 4);
        p = trun.body + 8;
        if (f & 1) at = base + v.getInt32((p += 4) - 4);
        const firstFlags = f & 4 ? next() : undefined;
        const chunk = { track, start: at, size: 0, count };
        for (let i = 0; i < count; i++) {
          const duration = f & 0x100 ? next() : def.duration;
          const size = f & 0x200 ? next() : def.size;
          const sf = f & 0x400 ? next() : i === 0 && firstFlags !== undefined ? firstFlags : def.flags;
          const shift = f & 0x800 ? v.getInt32((p += 4) - 4) : 0;
          track.clock = track.clock || 0;
          track.samples.push({ duration, size, shift, sync: !(sf & 0x10000), dts: track.clock });
          track.clock += duration; chunk.size += size; at += size;
        }
        if (at > b.length) throw new Error('truncated fragment');
        track.chunks.push(chunk); order.push(chunk);
      }
      prevEnd = at;
    }
  }
}

export async function fixMp4(blob) {
  if (!blob.type.includes('mp4')) return blob;
  try {
    const b = new Uint8Array(await blob.arrayBuffer()), file = parse(b);
    if (!file.top.some((x) => x.type === 'moof')) return blob; // already an ordinary MP4
    const order = [];
    readFragments(b, file, order);
    const tracks = [...file.tracks.values()].filter((t) => t.samples.length);
    if (!tracks.length) return blob;
    const copy = (x) => b.slice(x.start, x.end);
    const origin = Math.min(...tracks.map((t) => (t.first || 0) / t.timescale));
    const lengths = tracks.map((t) => t.samples.reduce((n, s) => n + s.duration, 0));
    const delays = tracks.map((t) => Math.round(((t.first || 0) / t.timescale - origin) * 1000));
    const ms = tracks.map((t, i) => Math.round((lengths[i] / t.timescale) * 1000) + delays[i]);
    const withDuration = (x, at0, at1, value) => {
      const out = copy(x), body = x.body - x.start, o = dv(out);
      if (out[body]) o.setBigUint64(body + at1, BigInt(value)); else o.setUint32(body + at0, value);
      return out;
    };
    const table = (type, rows, version = 0) => box(type, words(version << 24, rows.length), words(...rows.flat()));

    const build = (dataStart) => {
      let o = dataStart;
      const offsets = new Map(order.map((c) => { const at = o; o += c.size; return [c, at]; }));
      const traks = tracks.map((t, i) => {
        const { samples, chunks } = t;
        const stbl = [copy(t.stsd), table('stts', runs(samples.map((s) => s.duration)))];
        if (samples.some((s) => s.shift)) stbl.push(table('ctts', runs(samples.map((s) => s.shift)), 1));
        if (samples.some((s) => !s.sync)) stbl.push(box('stss', words(0, samples.filter((s) => s.sync).length), words(...samples.flatMap((s, n) => (s.sync ? [n + 1] : [])))));
        stbl.push(box('stsc', words(0, chunks.length), words(...chunks.flatMap((c, n) => [n + 1, c.count, 1]))));
        stbl.push(box('stsz', words(0, 0, samples.length), words(...samples.map((s) => s.size))));
        stbl.push(table('stco', chunks.map((c) => [offsets.get(c)])));
        const mdia = kid(b, t.trak, 'mdia'), minf = kid(b, mdia, 'minf');
        const newMinf = box('minf', ...boxes(b, minf.body, minf.end).filter((x) => x.type !== 'stbl').map(copy), box('stbl', ...stbl));
        const newMdia = box('mdia', withDuration(t.mdhd, 16, 24, lengths[i]), copy(kid(b, mdia, 'hdlr')), newMinf);
        const parts = [withDuration(t.tkhd, 20, 28, ms[i])];
        if (delays[i] > 0) parts.push(box('edts', box('elst', words(0, 2, delays[i], 0xffffffff, 0x10000, ms[i] - delays[i], 0, 0x10000))));
        return box('trak', ...parts, newMdia);
      });
      const mvhd = box('mvhd', words(0, 0, 0, 1000, Math.max(...ms), 0x10000, 0x01000000, 0, 0, 0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000, 0, 0, 0, 0, 0, 0, Math.max(...file.tracks.keys()) + 1));
      return box('moov', mvhd, ...traks);
    };

    const ftyp = box('ftyp', new TextEncoder().encode('isom'), words(512), new TextEncoder().encode('isomiso2mp41'));
    const total = order.reduce((n, c) => n + c.size, 0);
    const moovSize = build(0).length; // offsets do not change the size
    const moov = build(ftyp.length + moovSize + 8);
    const mdatHead = words(total + 8, 0x6d646174);
    return new Blob([ftyp, moov, mdatHead, ...order.map((c) => b.subarray(c.start, c.start + c.size))], { type: 'video/mp4' });
  } catch (e) {
    console.warn('Could not rewrite the MP4:', e);
    blob.fixError = e.message || String(e); // shown in the library
    return blob;
  }
}
