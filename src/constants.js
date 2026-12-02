(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  BandChart.PAGE_WIDTH = 794;
  BandChart.PAGE_HEIGHT = 1123;

  BandChart.GRID = {
    rows: 9,
    barsPerRow: 6,
    subCols: 4,
    subRows: 4,
    left: 40,
    right: 754,
    width: 714,
    barWidth: 119, // 714 / 6
    top: 102,
    rowHeight: 78,
    rowGap: 34,
    rowStride: 112, // 78 + 34
  };

  BandChart.KEYS = [
    '',
    'C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B',
    'Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm',
  ];

  BandChart.TIME_SIGNATURES = [
    '4/4', '3/4', '2/4', '6/8', '12/8', '9/8', '5/4', '7/8', '2/2', '3/8',
  ];

  BandChart.DEFAULT_SECTION_TAGS = [
    { id: 'intro', label: 'Intro', color: '#111827', style: 'solid' },
    { id: 'verse', label: 'Verse', color: '#111827', style: 'outline' },
    { id: 'verse1', label: 'Verse 1', color: '#111827', style: 'outline' },
    { id: 'verse2', label: 'Verse 2', color: '#111827', style: 'outline' },
    { id: 'prechorus', label: 'Pre-Chorus', color: '#1d4ed8', style: 'outline' },
    { id: 'chorus', label: 'Chorus', color: '#b91c1c', style: 'solid' },
    { id: 'interlude', label: 'Interlude', color: '#0f766e', style: 'outline' },
    { id: 'bridge', label: 'Bridge', color: '#7c3aed', style: 'solid' },
    { id: 'solo', label: 'Solo', color: '#b45309', style: 'outline' },
    { id: 'vamp', label: 'Vamp', color: '#374151', style: 'outline' },
    { id: 'tag', label: 'Tag', color: '#374151', style: 'outline' },
    { id: 'outro', label: 'Outro', color: '#111827', style: 'solid' },
    { id: 'ending', label: 'Ending', color: '#111827', style: 'solid' },
    { id: 'coda', label: 'Coda', color: '#111827', style: 'outline' },
  ];

  BandChart.DEFAULT_INSTRUMENTS = [
    { id: 'pad', label: 'Pad', title: 'Pad 鋪底', color: '#6d28d9' },
    { id: 'drum', label: 'Dr', title: 'Dr / Drum 鼓組', color: '#b91c1c' },
    { id: 'crossstick', label: 'CrossStick', title: 'CrossStick 鼓邊', color: '#991b1b' },
    { id: 'piano', label: 'Pi', title: 'Pi / Piano 鋼琴', color: '#1d4ed8' },
    { id: 'kb', label: 'KB', title: 'KB 電鋼琴', color: '#0284c7' },
    { id: 'eg', label: 'EG', title: 'EG 電吉他', color: '#d97706' },
    { id: 'ag', label: 'AG', title: 'AG 木吉他', color: '#059669' },
    { id: 'bass', label: 'Ba', title: 'Ba / Bass 貝斯', color: '#374151' },
  ];

  BandChart.BAND_CUE_TAGS = [
    { id: 'band-in', label: 'Band In', cueRole: 'band-in', color: '#047857' },
    { id: 'band-out', label: 'Band Out', cueRole: 'band-out', color: '#dc2626' },
  ];

  BandChart.DRUM_TECHNIQUES = [
    { id: 'dr-snare-24', label: 'Dr : Snare 2,4', color: '#b91c1c', cueRole: 'in' },
    { id: 'dr-stick-24', label: 'Dr : Stick 2,4', color: '#b91c1c', cueRole: 'in' },
    { id: 'dr-stick-3', label: 'Dr : Stick 3', color: '#b91c1c', cueRole: 'in' },
    { id: 'crossstick-cue', label: 'CrossStick', color: '#991b1b', cueRole: 'in' },
    { id: 'roll-cymbal-full', label: 'Roll Cymbal', color: '#b45309', cueRole: 'in' },
    { id: 'roll-cymbal-rc', label: 'RC', color: '#b45309', cueRole: 'in' },
  ];

  BandChart.EXPRESSION_TAGS = [
    { id: 'free-tempo', label: 'Free Tempo', color: '#0f766e', tpl: { type: 'expression', text: 'Free Tempo', color: '#0f766e', italic: true } },
    { id: 'cue-down', label: '下sign', color: '#1d4ed8', tpl: { type: 'expression', text: '下sign', color: '#1d4ed8' } },
    { id: 'cue-end', label: '收sign', color: '#b91c1c', tpl: { type: 'expression', text: '收sign', color: '#b91c1c' } },
    { id: 'ritard', label: 'ritard', color: '#7c3aed', tpl: { type: 'expression', text: 'ritard', color: '#7c3aed', italic: true } },
    { id: 'half-time', label: 'Half Time (♩×1/2)', color: '#1d4ed8', tpl: { type: 'tempo-feel', feel: 'half', text: 'Half Time', color: '#1d4ed8' } },
    { id: 'double-time', label: 'Double Time (♩×2)', color: '#b91c1c', tpl: { type: 'tempo-feel', feel: 'double', text: 'Double Time', color: '#b91c1c' } },
    { id: 'cresc', label: '漸強 (<)', color: '#111827', tpl: { type: 'hairpin', dir: 'cresc', spanBars: 1, color: '#111827' } },
    { id: 'decresc', label: '漸弱 (>)', color: '#111827', tpl: { type: 'hairpin', dir: 'decresc', spanBars: 1, color: '#111827' } },
  ];

  // 5-piece drum kit (Kick, Snare, Crossstick, Tom 1, Tom 2, Floor Tom) + Hi-Hat + Crash x2 (L/R) + China + Splash + Clap
  BandChart.DRUM_KIT_PIECES = [
    { id: 'crashL', label: 'Crash (L)', group: 'Cymbal' },
    { id: 'crashR', label: 'Crash (R)', group: 'Cymbal' },
    { id: 'china', label: 'China', group: 'Cymbal' },
    { id: 'splash', label: 'Splash', group: 'Cymbal' },
    { id: 'hihatOpen', label: 'Hi-Hat (開)', group: 'Hat' },
    { id: 'hihatClosed', label: 'Hi-Hat (閉)', group: 'Hat' },
    { id: 'tom1', label: 'Tom 1 (高)', group: '5-Piece' },
    { id: 'tom2', label: 'Tom 2 (中)', group: '5-Piece' },
    { id: 'floorTom', label: 'Floor Tom', group: '5-Piece' },
    { id: 'crossstick', label: 'Crossstick (鼓邊)', group: '5-Piece' },
    { id: 'snare', label: 'Snare (小鼓)', group: '5-Piece' },
    { id: 'kick', label: 'Kick (大鼓)', group: '5-Piece' },
    { id: 'clap', label: 'Clap (拍手)', group: 'Perc' },
  ];

  BandChart.MELODY_ROLL_NOTES = [
    "3'", "2'", "1'", '7', '6', '5', '4', '3', '2', '1', '7.', '6.', '5.',
  ];

  BandChart.REST_TYPES = [
    { id: 'whole', label: '全休止 (1分)', short: '1分' },
    { id: 'half', label: '二分休止 (2分)', short: '2分' },
    { id: 'quarter', label: '四分休止 (4分)', short: '4分' },
    { id: 'eighth', label: '八分休止 (8分)', short: '8分' },
    { id: 'sixteenth', label: '十六分休止 (16分)', short: '16分' },
    { id: 'thirtysecond', label: '三十二分休止 (32分)', short: '32分' },
  ];

  // Exact 16 combinations of 16th-note subdivisions requested by the user
  BandChart.SIXTEENTH_PATTERNS = [
    { id: '1', label: '1', desc: '正拍1 (四分音符)' },
    { id: '2', label: '2', desc: '16分休止 + 附點8分' },
    { id: '3', label: '3', desc: '8分休止 + 8分音符' },
    { id: '4', label: '4', desc: '附點8分休止 + 16分' },
    { id: '12', label: '12', desc: '第1, 2點' },
    { id: '13', label: '13', desc: '第1, 3點 (八分)' },
    { id: '14', label: '14', desc: '第1, 4點' },
    { id: '23', label: '23', desc: '第2, 3點' },
    { id: '24', label: '24', desc: '第2, 4點 (反拍)' },
    { id: '34', label: '34', desc: '第3, 4點' },
    { id: '123', label: '123', desc: '第1, 2, 3點' },
    { id: '124', label: '124', desc: '第1, 2, 4點' },
    { id: '134', label: '134', desc: '第1, 3, 4點' },
    { id: '234', label: '234', desc: '第2, 3, 4點' },
    { id: '1234', label: '1234', desc: '四連十六分' },
    { id: '0', label: '0', desc: '四分休止符' },
  ];

  BandChart.JIANPU_DEGREES = ['1', '2', '3', '4', '5', '6', '7', '0', '-'];

  BandChart.NUMBER_CHORDS = {
    arabic: {
      diatonic: ['1', '2m', '3m', '4', '5', '6m', '7m7b5'],
      common7: ['1maj7', '2m7', '3m7', '4maj7', '57', '5sus4', '6m7'],
      slash: ['1/3', '1/5', '4/5', '4/6', '5/7', '2m/4', '6m/5'],
      borrowed: ['b3', '4m', 'b6', 'b7', '#4m7b5', '37', '5/6'],
    },
    roman: {
      diatonic: ['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'VIIm7b5'],
      common7: ['Imaj7', 'IIm7', 'IIIm7', 'IVmaj7', 'V7', 'Vsus4', 'VIm7'],
      slash: ['I/III', 'I/V', 'IV/V', 'IV/VI', 'V/VII', 'IIm/IV', 'VIm/V'],
      borrowed: ['bIII', 'IVm', 'bVI', 'bVII', '#IVm7b5', 'III7', 'V/VI'],
    },
  };

  BandChart.CHORD_BUILDER_ROOTS = ['1', '2', '3', '4', '5', '6', '7'];
  BandChart.CHORD_BUILDER_QUALITIES = ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus2', 'dim', 'm7b5', 'add9', '6'];

  BandChart.REPEAT_SIGNS = [
    { id: 'repeat-start', label: '左反覆 ||:', short: '||:' },
    { id: 'repeat-end', label: '右反覆 :||', short: ':||' },
    { id: 'repeat-both', label: '雙反覆 :||:', short: ':||:' },
    { id: 'double-bar', label: '雙小節線 ||', short: '||' },
    { id: 'final-bar', label: '終止線 ||]', short: '||]' },
    { id: 'volta-1', label: '1房 (1.)', short: '1.' },
    { id: 'volta-2', label: '2房 (2.)', short: '2.' },
    { id: 'volta-custom', label: '自訂房 (1.2. / 3.)', short: '3.' },
    { id: 'segno', label: 'Segno', short: 'Segno', icon: 'segno' },
    { id: 'coda', label: 'Coda', short: 'Coda', icon: 'coda' },
    { id: 'ds', label: 'D.S. al Coda', short: 'D.S.' },
    { id: 'dc', label: 'D.C. al Fine', short: 'D.C.' },
    { id: 'to-coda', label: 'To Coda', short: 'To Coda', icon: 'coda' },
    { id: 'fine', label: 'Fine', short: 'Fine' },
    { id: 'skip-bar', label: '✕ 刪除小節 (跳列)', short: '✕' },
  ];

  BandChart.TAG_COLORS = [
    '#111827',
    '#b91c1c',
    '#1d4ed8',
    '#047857',
    '#7c3aed',
    '#b45309',
    '#be185d',
    '#0f766e',
  ];

  BandChart.PEN_COLORS = [
    { name: '黑色', value: '#111827' },
    { name: '紅色', value: '#dc2626' },
    { name: '藍色', value: '#2563eb' },
    { name: '綠色', value: '#059669' },
    { name: '紫色', value: '#7c3aed' },
    { name: '橘色', value: '#ea580c' },
  ];

  BandChart.GRID_UNIT_W = BandChart.GRID.barWidth / BandChart.GRID.subCols;
  BandChart.GRID_UNIT_H = BandChart.GRID.rowHeight / BandChart.GRID.subRows;

  BandChart.computePageLayout = function computePageLayout(song) {
    const G = BandChart.GRID;
    const cfg = (song && song.gridConfig) || {};
    const gW = Number(cfg.globalWidthDelta) || 0;
    const gH = Number(cfg.globalHeightDelta) || 0;
    const barWMap = cfg.barWidthDeltas || {};
    const barHMap = cfg.barHeightDeltas || {};

    const totalBars = G.rows * G.barsPerRow; // 54
    const maxRowUnits = G.barsPerRow * G.subCols; // 24 grid units = 714px (6 default bars)
    const bars = [];
    const rows = [];
    let curTop = G.top;
    let barIdx = 0;
    let r = 0;

    while (barIdx < totalBars) {
      let curLeft = G.left;
      let curUnits = 0;
      let maxRowH = 0;
      const rowBars = [];

      while (barIdx < totalBars) {
        const idx = barIdx;
        const wDelta = Number(barWMap[idx] ?? barWMap[String(idx)]) || 0;
        const hDelta = Number(barHMap[idx] ?? barHMap[String(idx)]) || 0;
        const wUnits = Math.max(2, Math.min(maxRowUnits, G.subCols + gW + wDelta));
        const hUnits = Math.max(2, Math.min(16, G.subRows + gH + hDelta));

        if (rowBars.length > 0 && curUnits + wUnits > maxRowUnits) {
          break;
        }

        const width = Math.round(wUnits * BandChart.GRID_UNIT_W * 100) / 100;
        const height = Math.round(hUnits * BandChart.GRID_UNIT_H * 100) / 100;

        const barObj = {
          index: idx,
          row: r,
          bar: rowBars.length,
          wUnits,
          hUnits,
          left: Math.round(curLeft * 100) / 100,
          right: Math.round((curLeft + width) * 100) / 100,
          top: Math.round(curTop * 100) / 100,
          bottom: Math.round((curTop + height) * 100) / 100,
          width,
          height,
        };
        bars.push(barObj);
        rowBars.push(barObj);
        curLeft += width;
        curUnits += wUnits;
        if (height > maxRowH) maxRowH = height;
        barIdx++;
      }

      const rowRight = curLeft;
      rows.push({
        row: r,
        top: Math.round(curTop * 100) / 100,
        bottom: Math.round((curTop + maxRowH) * 100) / 100,
        height: maxRowH,
        left: G.left,
        right: Math.round(rowRight * 100) / 100,
        width: Math.round((rowRight - G.left) * 100) / 100,
        bars: rowBars,
      });

      curTop += maxRowH + G.rowGap;
      r++;
    }

    const lastRowBottom = rows.length > 0 ? rows[rows.length - 1].bottom : BandChart.PAGE_HEIGHT - 48;
    const pageWidth = BandChart.PAGE_WIDTH;
    const pageHeight = Math.max(BandChart.PAGE_HEIGHT, Math.ceil(lastRowBottom + 48));

    return { pageWidth, pageHeight, bars, rows };
  };

  BandChart.findBarIndexForCoords = function findBarIndexForCoords(layout, x, y, allowAbovePx = 0) {
    if (!layout || !layout.rows) return null;
    for (let r = 0; r < layout.rows.length; r++) {
      const rowObj = layout.rows[r];
      if (y < rowObj.top - allowAbovePx || y > rowObj.bottom + 4) continue;
      for (const barObj of rowObj.bars) {
        if (x >= barObj.left - 3 && x <= barObj.right + 3 && y >= barObj.top - allowAbovePx && y <= barObj.bottom + 4) {
          return barObj.index;
        }
      }
    }
    return null;
  };

  BandChart.findNearestBarIndexForCoords = function findNearestBarIndexForCoords(layout, x, y) {
    if (!layout || !layout.rows || layout.rows.length === 0) return 0;
    let bestRow = layout.rows[0];
    let bestRowDist = Infinity;
    for (const rowObj of layout.rows) {
      const cy = rowObj.top + rowObj.height / 2;
      const dist = y >= rowObj.top - 28 && y <= rowObj.bottom + 8 ? 0 : Math.abs(y - cy);
      if (dist < bestRowDist) {
        bestRowDist = dist;
        bestRow = rowObj;
      }
    }
    let bestBar = bestRow.bars[0];
    let bestBarDist = Infinity;
    for (const barObj of bestRow.bars) {
      const cx = barObj.left + barObj.width / 2;
      const dist = x >= barObj.left && x <= barObj.right ? 0 : Math.abs(x - cx);
      if (dist < bestBarDist) {
        bestBarDist = dist;
        bestBar = barObj;
      }
    }
    return bestBar.index;
  };

  BandChart.normalizeInstCue = function normalizeInstCue(el) {
    const raw = String(el?.text || '').trim();
    const lower = raw.toLowerCase();
    let role = el?.cueRole || 'in';
    if (!el?.cueRole) {
      if (lower === 'band in') role = 'band-in';
      else if (lower === 'band out') role = 'band-out';
      else if (/\bout$/.test(lower)) role = 'out';
      else if (/\bonly$/.test(lower)) role = 'only';
      else role = 'in';
    }
    const baseLabel = raw.replace(/\s+(Only|Out|In)$/i, '').trim() || raw;
    const baseLower = baseLabel.toLowerCase();
    let kind = null;
    let key = baseLower;
    if (baseLower === 'roll cymbal' || baseLower === 'rc') {
      kind = 'roll-cymbal';
      key = 'rc';
    } else if (baseLower === 'crossstick' || baseLower === 'cross stick') {
      kind = 'drum';
      key = 'crossstick';
    } else if (/^dr(\b|\s*:)/i.test(baseLabel) || baseLower === 'drum' || baseLower === 'drums' || baseLower.includes('鼓')) {
      kind = 'drum';
      key = 'dr';
    } else if (baseLower === 'ba' || baseLower === 'bass' || baseLower.includes('貝斯')) kind = 'bass';
    else if (baseLower === 'pi' || baseLower === 'piano' || baseLower.includes('鋼琴')) kind = 'piano';
    else if (baseLower === 'kb' || baseLower === 'key' || baseLower === 'keyboard' || baseLower.includes('合成')) kind = 'kb';
    else if (baseLower === 'pad' || baseLower.includes('鋪底')) kind = 'pad';
    else if (baseLower === 'ag' || baseLower.includes('木吉他')) kind = 'ag';
    else if (baseLower === 'eg' || baseLower.includes('電吉他')) kind = 'eg';
    return { baseLabel, key, kind, role };
  };

  BandChart.computeBarInstrumentTimeline = function computeBarInstrumentTimeline(page, song, layoutInput) {
    const layout = layoutInput || BandChart.computePageLayout(song);
    const totalBars = layout.bars.length;
    const barItems = Array.from({ length: totalBars }, () => []);
    const skippedBars = new Set();

    for (const el of (page && page.elements) || []) {
      const idx = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
      if (el.type === 'skip-bar') {
        const bObj = layout.bars[idx];
        const rowBars = layout.rows[bObj.row]?.bars || [];
        const span = Math.max(1, Math.min(6, Number(el.spanBars) || 1));
        for (let sb = bObj.bar; sb < Math.min(rowBars.length, bObj.bar + span); sb++) {
          skippedBars.add(rowBars[sb].index);
        }
        continue;
      }
      barItems[idx].push(el);
    }

    const activeMap = new Map();
    let bandMuted = false;
    let onlyKey = null;
    let explicitlyActivated = false;
    const lineup = (song && Array.isArray(song.lineup) && song.lineup.length > 0)
      ? song.lineup
      : BandChart.DEFAULT_INSTRUMENTS;

    const timeline = [];
    for (let i = 0; i < totalBars; i++) {
      if (skippedBars.has(i)) {
        timeline.push({
          barIdx: i,
          skipped: true,
          bandMuted,
          onlyKey,
          explicitlyActivated,
          activeMap: new Map(activeMap),
          explicitCues: [],
        });
        continue;
      }

      const instEls = barItems[i]
        .filter((el) => el.type === 'instrument')
        .sort((a, b) => a.x - b.x);

      const explicitKeysInBar = new Set();

      for (const el of instEls) {
        const cue = BandChart.normalizeInstCue(el);
        if (cue.role === 'band-out') {
          bandMuted = true;
          onlyKey = null;
          explicitlyActivated = true;
          activeMap.clear();
          continue;
        }
        if (cue.role === 'band-in') {
          bandMuted = false;
          onlyKey = null;
          explicitlyActivated = true;
          for (const member of lineup) {
            const mCue = BandChart.normalizeInstCue({ text: member.label });
            if (!activeMap.has(mCue.key)) {
              activeMap.set(mCue.key, {
                key: mCue.key,
                label: member.label,
                kind: mCue.kind,
                color: member.color,
                drumPattern: null,
                melodyPattern: null,
                enteredBarIdx: i,
              });
            }
          }
          continue;
        }

        explicitKeysInBar.add(cue.key);
        explicitlyActivated = true;

        if (cue.role === 'out') {
          activeMap.delete(cue.key);
          if (onlyKey === cue.key) onlyKey = null;
          continue;
        }

        const prev = activeMap.get(cue.key);
        const hasDrumPat = Boolean(el.drumPattern && Object.keys(el.drumPattern).length > 0);
        const hasMelPat = Boolean(Array.isArray(el.melodyPattern) && el.melodyPattern.some(Boolean));
        const hasCompPat = Boolean(Array.isArray(el.chordCompPattern) && el.chordCompPattern.some(Boolean));
        const explicitMode = el.melodyMode === 'chord' || el.melodyMode === 'melody' ? el.melodyMode : null;

        const nextEntry = {
          key: cue.key,
          label: cue.baseLabel,
          kind: cue.kind,
          color: el.color || (prev && prev.color) || '#111827',
          drumPattern: hasDrumPat ? el.drumPattern : (prev ? prev.drumPattern : null),
          melodyMode: explicitMode || (hasMelPat ? 'melody' : hasCompPat ? 'chord' : prev ? prev.melodyMode : null),
          melodyPattern: hasMelPat ? el.melodyPattern : (hasCompPat || explicitMode === 'chord' ? null : (prev ? prev.melodyPattern : null)),
          chordCompPattern: hasCompPat ? el.chordCompPattern : (hasMelPat || explicitMode === 'melody' ? null : (prev ? prev.chordCompPattern : null)),
          enteredBarIdx: prev ? prev.enteredBarIdx : i,
          sourceEl: el,
        };

        bandMuted = false;
        if (cue.role === 'only') {
          onlyKey = cue.key;
        } else {
          if (onlyKey && onlyKey !== cue.key) {
            // Leaving solo mode when another instrument explicitly enters
            onlyKey = null;
          }
        }
        activeMap.set(cue.key, nextEntry);
      }

      // Build immutable per-bar snapshot so inherited flags stay accurate
      const barSnapshot = new Map();
      for (const [k, entry] of activeMap.entries()) {
        if (onlyKey && k !== onlyKey) continue;
        barSnapshot.set(k, {
          ...entry,
          inherited: !explicitKeysInBar.has(k),
        });
      }

      timeline.push({
        barIdx: i,
        skipped: false,
        bandMuted,
        onlyKey,
        explicitlyActivated,
        activeMap: barSnapshot,
        rawActiveMap: new Map(activeMap),
        explicitCues: instEls,
      });
    }

    return timeline;
  };
})(window);
