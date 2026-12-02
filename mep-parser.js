/* ------------------------------------------------------------------
   MEP checklist parser (browser + Node)
   Turns any contractor checklist tab (matrix or transposed layout) into
   a flat list of work points:  {unit, stage, state}
   states: done | pending | wip | hold | na
------------------------------------------------------------------- */
(function (root) {
  'use strict';

  const norm = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  const MONTH = '(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*';
  const RX = {
    pct: /^(\d{1,3}(?:\.\d+)?)\s*%$/,
    done: /^(true|checked|done|complete[d]?|ok|okay|yes|y|✓|✔|✅|finished|installed|tested|handed ?over|fixed|laid|cleared|passed|approved|received|available|completed ok|done ok|dn)$/i,
    na: /^(na|n\/a|n\.a\.?|not applicable|not req(uired)?|nr|n\/r|--+|-|—|–)$/i,
    pending: /^(false|unchecked|pending|pndg|not ?started|not ?done|not ?yet|nil|no|n|x|✗|✘|❌|todo|to do|balance|bal|open|yet to start|ytd|ns)$/i,
    hold: /\b(hold|ho[il]d|on hold|stuck|blocked|obstruct\w*|clash\w*|issue\w*|awaiting|waiting|no access|rework|snag\w*|not allowed|stopped)\b/i,
    wip: /\b(wip|in ?progress|on ?going|ongoing|partial\w*|started|half)\b/i,
    dateNum: /^\d{1,2}[\/\-.]\d{1,2}([\/\-.]\d{2,4})?$/,
    dateTxt: new RegExp('^\\d{1,2}[ \\-.]' + MONTH + '([ \\-.,]+\\d{2,4})?$', 'i'),
    dateTxt2: new RegExp('^' + MONTH + '[ \\-.]\\d{1,2}([ \\-.,]+\\d{2,4})?$', 'i'),
    remarkHdr: /(remark|comment|note|reason|hold ?up|issue|observation)/i,
    skipHdr: /^(total|grand total|%|progress|completion|completed %|summary|overall|sr\.? ?no|s\.? ?no|sl\.? ?no|so\.? ?no|serial|no\.?|(start|end|finish|finished|completion|final|target|handover) ?dates?|start|end|finish|duration|timelines?|concern|scope|vendor|contractor( name)?|flat ?e? ?type|issues?)$/i,
    skipRow: /^(total|grand total|summary|progress|completion|overall|%|average|avg)/i,
    unitish: /(flat|floor|\bfl\b|unit|apt|lobb|looby|basement|tower|\bt-?\d|\b\d{3,4}\b|^g\b|\bg\+|terrace|stilt|podium|shaft|zone|\bb-?\d|room|villa|block|level|\bl-?\d)/i
  };

  /* classify one cell -> state, or null when it is a text label / blank */
  function classify(raw, opts) {
    const s = norm(raw);
    if (!s) return null;
    let m = s.match(RX.pct);
    if (m) { const n = parseFloat(m[1]); return n >= 100 ? 'done' : n <= 0 ? 'pending' : 'wip'; }
    if (RX.done.test(s)) return 'done';
    if (RX.na.test(s)) return 'na';
    if (RX.pending.test(s)) return 'pending';
    if (s.length <= 32 && RX.hold.test(s)) return 'hold';
    if (s.length <= 32 && /\b(pending|need\w*\s*att\w*)\b/i.test(s)) return 'pending';
    if (RX.dateNum.test(s) || RX.dateTxt.test(s) || RX.dateTxt2.test(s)) return (opts && opts.dateIsDone) ? 'done' : 'wip';
    if (s.length <= 32 && RX.wip.test(s)) return 'wip';
    return null;
  }

  /* ---------- location / part inference from tab name ---------- */
  function inferLoc(tabName, def) {
    const n = norm(tabName);
    let loc = null, m;
    if ((m = n.match(/(?:tower|twr|(?<![a-z])t)[\s\-_]*0?(\d)/i))) loc = 'Tower ' + m[1];
    else if (/club/i.test(n)) loc = 'Club Area';
    else if (/wtp/i.test(n)) loc = 'WTP';
    else if (/stp/i.test(n)) loc = 'STP';
    else if (/basement|bsmt|\bb[12]\b|\bub\b|\blb\b/i.test(n)) loc = 'Basement';
    else if (/common/i.test(n)) loc = 'Common Areas';
    else if (/terrace/i.test(n)) loc = 'Terrace';
    else if (/pump/i.test(n)) loc = 'Pump Room';
    if (!loc) loc = def || n || 'General';
    let part = '';
    if (/lobb|looby/i.test(n)) part = 'Lobbies';
    else if (/flat/i.test(n)) part = 'Flats';
    else if (/balcon/i.test(n)) part = 'Balconies';
    else if (/common/i.test(n) && loc !== 'Common Areas') part = 'Common';
    else if (/terrace/i.test(n) && loc !== 'Terrace') part = 'Terrace';
    return { loc, part };
  }

  function unitScore(labels) {
    const u = Array.from(new Set(labels));
    if (!u.length) return 0;
    let hit = 0;
    u.forEach(l => { if (RX.unitish.test(l) || /^\d{1,4}$/.test(l)) hit++; });
    return hit / u.length;
  }

  /* ---------- parse one tab ---------- */
  function parseTab(aoa, opts) {
    opts = opts || {};
    const blankIsPending = opts.blankIsPending !== false;
    const nR = aoa.length;
    let nC = 0;
    aoa.forEach(r => { if (r.length > nC) nC = r.length; });
    const g = aoa.map(r => { const o = []; for (let c = 0; c < nC; c++) o.push(norm(r[c])); return o; });
    const cls = g.map(r => r.map(v => classify(v, opts)));

    const rowCnt = new Array(nR).fill(0), colCnt = new Array(nC).fill(0);
    let total = 0;
    for (let r = 0; r < nR; r++) for (let c = 0; c < nC; c++) if (cls[r][c]) { rowCnt[r]++; colCnt[c]++; total++; }
    if (total < 3) return { unparsed: true, reason: 'No recognisable status cells (done / pending / % / dates) found', items: [], remarks: [] };

    const maxCol = Math.max.apply(null, colCnt), maxRow = Math.max.apply(null, rowCnt);
    const keepCol = colCnt.map(n => n >= 2 && n >= 0.12 * maxCol);
    const keepRow = rowCnt.map(n => n >= 2 && n >= 0.12 * maxRow);
    // 1-status-wide sheets (single "Status" column): allow when only one column qualifies
    let colsKept = keepCol.filter(Boolean).length, rowsKept = keepRow.filter(Boolean).length;
    if (!colsKept || !rowsKept) {
      for (let c = 0; c < nC; c++) keepCol[c] = colCnt[c] >= 2;
      for (let r = 0; r < nR; r++) keepRow[r] = rowCnt[r] >= 1;
      colsKept = keepCol.filter(Boolean).length; rowsKept = keepRow.filter(Boolean).length;
      if (!colsKept || !rowsKept) return { unparsed: true, reason: 'Status cells too scattered to read a layout', items: [], remarks: [] };
    }

    let firstDataRow = -1, lastDataRow = -1;
    for (let r = 0; r < nR; r++) if (keepRow[r]) { if (firstDataRow < 0) firstDataRow = r; lastDataRow = r; }
    let firstStatusCol = nC;
    for (let c = 0; c < nC; c++) if (keepCol[c]) { firstStatusCol = c; break; }

    // header-aware identity columns: "FLAT" (flat number) and "Areas" (toilet / kitchen ...) -> unit = flat, so a flat is counted once
    let flatCol = -1, areaCol = -1;
    for (let c = 0; c < firstStatusCol; c++) {
      const hs = []; for (let r = firstDataRow - 1; r >= 0 && hs.length < 2; r--) if (g[r][c] && !cls[r][c]) hs.push(g[r][c]);
      const h = (hs[0] || '').trim();
      if (flatCol < 0 && /^flat(\s*(no\.?|number|#))?$/i.test(h)) flatCol = c;
      else if (areaCol < 0 && /^(areas?|sub[\s-]?areas?)$/i.test(h)) areaCol = c;
    }
    const rowFlat = r => flatCol >= 0 && g[r][flatCol] ? g[r][flatCol] : '';
    const rowLabel = r => {
      if (flatCol >= 0 && g[r][flatCol]) return [g[r][flatCol], areaCol >= 0 ? g[r][areaCol] : ''].filter(Boolean).join(' · ');
      const parts = [];
      for (let c = 0; c < firstStatusCol; c++) if (g[r][c] && !cls[r][c]) parts.push(g[r][c]);
      if (parts.length > 1 && /^\d{1,3}$/.test(parts[0])) parts.shift();
      return parts.slice(-2).join(' · ');
    };
    const colLabel = c => {
      const parts = [];
      for (let r = firstDataRow - 1; r >= 0 && parts.length < 2; r--) {
        const v = g[r][c];
        if (v && !cls[r][c] && !parts.includes(v)) parts.unshift(v);
      }
      return parts.join(' › ');
    };

    // sparse columns/rows (e.g. a last stage that is mostly blank) are still real work points:
    // keep every headed column next to the status block and every labelled row inside it
    let lastKeptCol = firstStatusCol;
    for (let c = 0; c < nC; c++) if (keepCol[c]) lastKeptCol = c;
    for (let c = firstStatusCol; c < nC; c++) {
      if (keepCol[c]) continue;
      const h = colLabel(c);
      if (!h || RX.remarkHdr.test(h)) { if (c > lastKeptCol) break; else continue; }
      if (c <= lastKeptCol + 1) { keepCol[c] = true; if (c > lastKeptCol) lastKeptCol = c; }
    }
    for (let r = lastDataRow + 1; r < nR && rowCnt[r] >= 1 && rowLabel(r); r++) { keepRow[r] = true; lastDataRow = r; }
    for (let r = firstDataRow; r <= lastDataRow; r++) if (!keepRow[r] && rowLabel(r)) keepRow[r] = true;

    const cols = [], rows = [];
    for (let c = 0; c < nC; c++) if (keepCol[c]) cols.push({ c, label: colLabel(c) });
    for (let r = firstDataRow; r <= lastDataRow; r++) if (keepRow[r]) rows.push({ r, label: rowLabel(r) });

    // remark columns (text columns whose header looks like remarks) – separate from stages
    const remarkCols = [];
    for (let c = 0; c < nC; c++) {
      const h = colLabel(c);
      if (!keepCol[c] && h && RX.remarkHdr.test(h)) remarkCols.push(c);
    }
    const stageCols = cols.filter(x => !RX.skipHdr.test(x.label.split(' › ').pop()) && !RX.remarkHdr.test(x.label));
    const dataRows = rows.filter(x => !RX.skipRow.test(x.label));
    if (!stageCols.length || !dataRows.length) return { unparsed: true, reason: 'Layout detected but no usable stage/unit labels', items: [], remarks: [] };

    // orientation: which axis is the "unit" (flat/floor) axis
    const rowSc = unitScore(dataRows.map(x => x.label));
    const colSc = unitScore(stageCols.map(x => x.label));
    let rowsAreUnits;
    if (opts.rowsAreUnits === true || opts.rowsAreUnits === false) rowsAreUnits = opts.rowsAreUnits;
    else if (flatCol >= 0) rowsAreUnits = true;                    // an explicit FLAT column: rows are flats / areas, columns are work stages
    else if (rowSc !== colSc) rowsAreUnits = rowSc > colSc;
    else rowsAreUnits = new Set(dataRows.map(x => x.label)).size >= new Set(stageCols.map(x => x.label)).size;

    const items = [];
    dataRows.forEach(R => {
      stageCols.forEach(C => {
        let st = cls[R.r][C.c];
        if (!st) {
          if (g[R.r][C.c]) st = 'wip';                 // free text in a status cell = something is under way / noted
          else if (blankIsPending) st = 'pending';
          else return;
        }
        const unit = rowsAreUnits ? R.label : C.label;
        const stage = rowsAreUnits ? C.label : R.label;
        if (!unit && !stage) return;
        const it = { unit: unit || '(unlabelled)', stage: stage || '(unlabelled)', state: st };
        if (rowsAreUnits) { const f = rowFlat(R.r); if (f) it.flat = f; }
        items.push(it);
      });
    });

    const remarks = [];
    remarkCols.forEach(c => dataRows.forEach(R => {
      const t = g[R.r][c];
      if (t && !RX.na.test(t)) remarks.push({ unit: rowsAreUnits ? R.label : '(row)', text: t });
    }));

    return { items, remarks, meta: { rows: dataRows.length, cols: stageCols.length, rowsAreUnits } };
  }

  /* ---------- parse a whole workbook (object: tabName -> aoa) ---------- */
  /* "list" layout: one row per work item and a single column headed Status (plus optional dates / concern / remarks).
     Returns null when the tab is not of that kind, so the normal matrix parser handles it. */
  function parseList(aoa, opts) {
    const g = (aoa || []).map(r => (r || []).map(norm));
    const nR = g.length; if (nR < 3) return null;
    let hr = -1, sc = -1;
    for (let r = 0; r < Math.min(nR, 8) && hr < 0; r++) {
      const cs = []; g[r].forEach((v, c) => { if (/^status$/i.test(v)) cs.push(c); });
      if (cs.length === 1) { hr = r; sc = cs[0]; }
    }
    if (hr < 0) return null;
    const hdr = g[hr], nC = Math.max.apply(null, g.map(r => r.length));
    const cnt = c => { let n = 0; for (let r = hr + 1; r < nR; r++) if (classify(g[r][c], opts)) n++; return n; };
    if (cnt(sc) < 2) return null;
    for (let c = 0; c < nC; c++) {                                  // another real stage column -> it is a matrix, not a list
      if (c === sc) continue; const h = hdr[c] || '';
      if (RX.skipHdr.test(h) || RX.remarkHdr.test(h)) continue;
      if (cnt(c) >= 3 && !/^(start|end|finish|duration)/i.test(h)) return null;
    }
    let wc = -1;
    for (let c = 0; c < nC && wc < 0; c++) if (c !== sc && /(work|scope|activit|item|descri|particular|schedule|steps?)/i.test(hdr[c] || '')) wc = c;
    if (wc < 0) for (let c = 0; c < nC && wc < 0; c++) if (c !== sc && hdr[c] && !RX.skipHdr.test(hdr[c])) wc = c;
    if (wc < 0) return null;
    let rc = -1; for (let c = 0; c < nC; c++) if (/remark|comment|issue/i.test(hdr[c] || '')) rc = c;
    const items = [], remarks = [], blank = !(opts && opts.blankIsPending === false);
    for (let r = hr + 1; r < nR; r++) {
      const label = g[r][wc]; if (!label || RX.skipRow.test(label)) continue;
      const raw = g[r][sc]; let st = classify(raw, opts);
      if (!st) st = raw ? 'wip' : (blank ? 'pending' : null);
      if (!st) continue;
      items.push({ unit: '(list)', stage: label, state: st });
      if (rc >= 0 && g[r][rc] && !RX.na.test(g[r][rc])) remarks.push({ unit: label, text: g[r][rc] });
    }
    if (!items.length) return null;
    return { items, remarks, meta: { rows: items.length, cols: 1, rowsAreUnits: false } };
  }

  function parseSource(src, tabsData, opts) {
    opts = opts || {};
    const out = { items: [], remarks: [], tabs: [] };
    const skip = (src.skipTabs || []).map(x => String(x).trim().toLowerCase());
    Object.keys(tabsData).forEach(tab => {
      if (skip.indexOf(tab.trim().toLowerCase()) >= 0) return;
      const li = inferLoc(tab, src.locDefault);
      const loc = li.loc, part = li.part || (src.partFromTab ? norm(tab) : '');
      const dateIsDone = /dates?\b/i.test(tab) || !!src.datesAreDone;
      const popts = Object.assign({}, opts, { dateIsDone });
      if (typeof src.rowsAreUnits === 'boolean') popts.rowsAreUnits = src.rowsAreUnits;
      const r = (src.noList ? null : parseList(tabsData[tab], popts)) || parseTab(tabsData[tab], popts);
      if (r.unparsed) { out.tabs.push({ tab, ok: false, reason: r.reason, loc, part }); return; }
      r.items.forEach(i => {
        let L = loc, stg = i.stage;
        if (src.towerInStage && stg.indexOf(' › ') > 0) {   // header like "T-01 › Brick work": tower on top, work stage below
          const parts = stg.split(' › '), pre = parts[0].trim(); stg = parts.slice(1).join(' › ');
          const m = /^t(?:ower)?[-\s]*0*(\d+)$/i.exec(pre);
          L = m ? 'Tower ' + m[1] : pre;
        }
        let P2 = part, U = (src.unitFromTab || i.unit === '(list)') ? norm(tab) : i.unit;
        if (src.towerFromUnit) {                                   // unit like "T-1" / "Upper basement · T-01" : tower is in the unit label
          const m = /(^|[^a-z])t(?:ower)?[-\s]*0*(\d)(?!\d)/i.exec(i.unit);
          if (m) { L = 'Tower ' + m[2]; P2 = norm(tab); U = norm(i.unit.replace(m[0].slice(m[1].length), '').replace(/[\s·\-–|]+$/, '').replace(/^[\s·\-–|]+/, '')) || norm(tab); }
        }
        out.items.push({ disc: src.disc, contractor: src.name, tab, loc: L, part: P2, unit: U, flat: i.flat || U, stage: stg, state: i.state });
      });
      r.remarks.forEach(i => out.remarks.push({ disc: src.disc, contractor: src.name, tab, loc, part, unit: i.unit, text: i.text }));
      out.tabs.push({ tab, ok: true, n: r.items.length, loc, part, rowsAreUnits: r.meta.rowsAreUnits, dateIsDone });
    });
    return out;
  }

  const api = { classify, parseTab, parseList, parseSource, inferLoc, norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MEP = api;
})(typeof window !== 'undefined' ? window : globalThis);
