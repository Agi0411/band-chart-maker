(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  BandChart.PAGE_WIDTH = 794;
  BandChart.PAGE_HEIGHT = 1123;

  BandChart.PAPER_SIZES = {
    A4: { id: 'A4', label: 'A4 直式 (210×297mm)', width: 794, height: 1123, pdfW: 595.28, pdfH: 841.89, barsPerRow: 6, rows: 9 },
    'A4-L': { id: 'A4-L', label: 'A4 橫式 (297×210mm)', width: 1123, height: 794, pdfW: 841.89, pdfH: 595.28, barsPerRow: 8, rows: 6 },
    A3: { id: 'A3', label: 'A3 直式 (297×420mm)', width: 1123, height: 1587, pdfW: 841.89, pdfH: 1190.55, barsPerRow: 8, rows: 13 },
    B4: { id: 'B4', label: 'B4 直式 (250×353mm)', width: 945, height: 1334, pdfW: 708.66, pdfH: 1000.63, barsPerRow: 7, rows: 11 },
    B5: { id: 'B5', label: 'B5 直式 (176×250mm)', width: 665, height: 945, pdfW: 498.9, pdfH: 708.66, barsPerRow: 5, rows: 7 },
    Letter: { id: 'Letter', label: 'Letter (8.5×11in)', width: 816, height: 1056, pdfW: 612, pdfH: 792, barsPerRow: 6, rows: 8 },
  };

  BandChart.getPaperSpec = function getPaperSpec(paperSize) {
    return BandChart.PAPER_SIZES[paperSize] || BandChart.PAPER_SIZES.A4;
  };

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
    { id: 'bass', label: 'Bs', title: 'Bs / Bass 貝斯', color: '#374151' },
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
    "3'", "2'", "1'", '7', '6', '5', '4', '3', '2', '1', '7.', '6.', '5.', '-', '0',
  ];

  // One full 12-note octave position (including black keys) for + / - position shifting
  BandChart.MELODY_OCTAVE_KEYS = [
    { deg: '1', black: false, label: '1', enh: '' },
    { deg: '#1', black: true, label: '#1', enh: 'b2' },
    { deg: '2', black: false, label: '2', enh: '' },
    { deg: '#2', black: true, label: '#2', enh: 'b3' },
    { deg: '3', black: false, label: '3', enh: '' },
    { deg: '4', black: false, label: '4', enh: '' },
    { deg: '#4', black: true, label: '#4', enh: 'b5' },
    { deg: '5', black: false, label: '5', enh: '' },
    { deg: '#5', black: true, label: '#5', enh: 'b6' },
    { deg: '6', black: false, label: '6', enh: '' },
    { deg: '#6', black: true, label: '#6', enh: 'b7' },
    { deg: '7', black: false, label: '7', enh: '' },
  ];

  BandChart.formatJianpuAtOctave = function formatJianpuAtOctave(baseDeg, octShift = 0) {
    if (baseDeg === '-' || baseDeg === '0') return baseDeg;
    const clamped = Math.max(-2, Math.min(2, Number(octShift) || 0));
    const octSuffix = clamped > 0 ? "'".repeat(clamped) : clamped < 0 ? '.'.repeat(Math.abs(clamped)) : '';
    return `${baseDeg}${octSuffix}`;
  };

  BandChart.REST_TYPES = [
    { id: 'whole', label: '全休止 (1分)', short: '1分' },
    { id: 'half', label: '二分休止 (2分)', short: '2分' },
    { id: 'half-dot', label: '附點二分休止 (2分.)', short: '2分附點' },
    { id: 'quarter', label: '四分休止 (4分)', short: '4分' },
    { id: 'quarter-dot', label: '附點四分休止 (4分.)', short: '4分附點' },
    { id: 'eighth', label: '八分休止 (8分)', short: '8分' },
    { id: 'eighth-dot', label: '附點八分休止 (8分.)', short: '8分附點' },
    { id: 'sixteenth', label: '十六分休止 (16分)', short: '16分' },
    { id: 'thirtysecond', label: '三十二分休止 (32分)', short: '32分' },
  ];

  BandChart.RHYTHM_DOTS = [
    { id: 'dot', label: '附點記號 •（貼於音符/休止符右側）', short: '附點 •' },
  ];

  BandChart.ACCIDENTALS = [
    { id: 'sharp', symbol: '♯', label: '升記號 ♯ (#)' },
    { id: 'flat', symbol: '♭', label: '降記號 ♭ (b)' },
    { id: 'natural', symbol: '♮', label: '還原記號 ♮' },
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
  BandChart.CHORD_BUILDER_QUALITIES = ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus7', '7sus4', 'sus2', 'dim', 'm7b5', 'add9', '6'];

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
    const spec = BandChart.getPaperSpec(song && song.paperSize);
    const cfg = (song && song.gridConfig) || {};
    const gW = Number(cfg.globalWidthDelta) || 0;
    const gH = Number(cfg.globalHeightDelta) || 0;
    const barHMap = cfg.barHeightDeltas || {};
    const rowBarsMap = cfg.rowBarsMap || {};

    const pageWidth = spec.width;
    const pageHeight = spec.height; // Fixed to chosen paper size; adjusting bar counts/heights never alters paper size
    const marginX = G.left;
    const usableW = pageWidth - marginX * 2;
    const defaultBarsPerRow = Math.max(1, Math.min(8, Number(cfg.barsPerRow) || spec.barsPerRow || G.barsPerRow));
    const maxRows = spec.rows || G.rows;

    const bars = [];
    const rows = [];
    let curTop = G.top;
    let barIdx = 0;
    let r = 0;
    const maxBottomY = pageHeight - 28;

    while (r < maxRows + 4) {
      const targetCount = Math.max(
        1,
        Math.min(8, Number(rowBarsMap[r] ?? rowBarsMap[String(r)] ?? defaultBarsPerRow))
      );
      const barW = Math.round((usableW / targetCount) * 100) / 100;
      let curLeft = marginX;
      let maxRowH = 0;
      const rowBars = [];

      for (let c = 0; c < targetCount; c++) {
        const idx = barIdx + c;
        const hDelta = Number(barHMap[idx] ?? barHMap[String(idx)]) || 0;
        const hUnits = Math.max(2, Math.min(16, G.subRows + gH + hDelta));
        const height = Math.round(hUnits * BandChart.GRID_UNIT_H * 100) / 100;

        rowBars.push({
          index: idx,
          row: r,
          bar: c,
          wUnits: G.subCols, // Always 4 quarter-note beats for clean chord & rhythm alignment
          hUnits,
          rowBarsCount: targetCount,
          left: Math.round(curLeft * 100) / 100,
          right: Math.round((curLeft + barW) * 100) / 100,
          top: Math.round(curTop * 100) / 100,
          bottom: Math.round((curTop + height) * 100) / 100,
          width: barW,
          height,
        });
        curLeft += barW;
        if (height > maxRowH) maxRowH = height;
      }

      if (rows.length > 0 && curTop + maxRowH > maxBottomY) {
        break;
      }

      barIdx += targetCount;
      rowBars.forEach((b) => bars.push(b));
      rows.push({
        row: r,
        top: Math.round(curTop * 100) / 100,
        bottom: Math.round((curTop + maxRowH) * 100) / 100,
        height: maxRowH,
        barsCount: targetCount,
        left: marginX,
        right: Math.round(curLeft * 100) / 100,
        width: Math.round((curLeft - marginX) * 100) / 100,
        bars: rowBars,
      });

      curTop += maxRowH + G.rowGap;
      r++;
      if (r >= maxRows && !cfg.barsPerRow && Object.keys(rowBarsMap).length === 0) {
        break;
      }
    }

    return {
      paperSize: spec.id,
      pdfW: spec.pdfW,
      pdfH: spec.pdfH,
      barsPerRow: defaultBarsPerRow,
      unitW: usableW / (defaultBarsPerRow * G.subCols),
      pageWidth,
      pageHeight,
      bars,
      rows,
    };
  };

  BandChart.findBarIndexForCoords = function findBarIndexForCoords(layout, x, y, allowAbovePx = 0) {
    if (!layout || !layout.rows) return null;
    // First prefer strict inside-bar hit before checking header gap above a row
    for (let r = 0; r < layout.rows.length; r++) {
      const rowObj = layout.rows[r];
      if (y < rowObj.top || y > rowObj.bottom + 2) continue;
      for (const barObj of rowObj.bars) {
        if (x >= barObj.left - 3 && x <= barObj.right + 3) {
          return barObj.index;
        }
      }
    }
    if (allowAbovePx > 0) {
      for (let r = 0; r < layout.rows.length; r++) {
        const rowObj = layout.rows[r];
        if (y >= rowObj.top - allowAbovePx && y < rowObj.top) {
          for (const barObj of rowObj.bars) {
            if (x >= barObj.left - 3 && x <= barObj.right + 3) {
              return barObj.index;
            }
          }
        }
      }
    }
    return null;
  };

  BandChart.findNearestBarIndexForCoords = function findNearestBarIndexForCoords(layout, x, y) {
    if (!layout || !layout.rows || layout.rows.length === 0) return 0;
    let bestRow = null;
    // 1. Inside bar body [top .. bottom]
    for (const rowObj of layout.rows) {
      if (y >= rowObj.top && y <= rowObj.bottom) {
        bestRow = rowObj;
        break;
      }
    }
    // 2. Above a bar's top line (section tag, volta, modulation, etc. in gap above rowObj.top)
    if (!bestRow) {
      let minTopDist = Infinity;
      for (const rowObj of layout.rows) {
        if (y < rowObj.top && rowObj.top - y <= 36) {
          const d = rowObj.top - y;
          if (d < minTopDist) {
            minTopDist = d;
            bestRow = rowObj;
          }
        }
      }
    }
    // 3. Nearest row fallback
    if (!bestRow) {
      bestRow = layout.rows[0];
      let bestRowDist = Infinity;
      for (const rowObj of layout.rows) {
        const d = y < rowObj.top ? rowObj.top - y : y > rowObj.bottom ? y - rowObj.bottom : 0;
        if (d < bestRowDist) {
          bestRowDist = d;
          bestRow = rowObj;
        }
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
    } else if (baseLower === 'bs' || baseLower === 'ba' || baseLower === 'bass' || baseLower.includes('貝斯')) kind = 'bass';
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

  // Permissive Chord Validation (allows flexible jazz/pop voicings like 3sus7/7, 3/5#, C7#9b13) while blocking non-chord junk (+=, =, !, prose)
  const CHORD_BODY_TOKEN_RE = '(?:maj|min|mmaj|dim|aug|sus|add|no|omit|dom|alt|lyd|m|\\d+|[#b♯♭△ø°+(),\\-])';
  const CHORD_ROOT_RE = '(?:[#b♯♭]?(?:[A-Ga-g]|VII|III|VI|IV|II|V|I(?![A-Za-z])|[1-7])[#b♯♭]?)';
  const CHORD_VALID_RE = new RegExp(
    `^(?:N\\.?C\\.?|%|${CHORD_ROOT_RE}${CHORD_BODY_TOKEN_RE}*(?:\\/${CHORD_ROOT_RE})?)$`,
    'i'
  );

  const DEGREE_FAMILY = [
    { suffix: '', desc: '大三和弦' },
    { suffix: 'maj7', desc: '大七和弦' },
    { suffix: '7', desc: '屬七和弦' },
    { suffix: 'm7', desc: '小七和弦' },
    { suffix: 'm', desc: '小三和弦' },
    { suffix: 'sus4', desc: '掛留四 (sus4)' },
    { suffix: 'sus7', desc: '七掛留 (sus7)' },
    { suffix: '7sus4', desc: '屬七掛四' },
    { suffix: 'add9', desc: '加九和弦' },
    { suffix: '6', desc: '大六和弦' },
    { suffix: '9', desc: '屬九和弦' },
    { suffix: 'm9', desc: '小九和弦' },
    { suffix: 'm7b5', desc: '半減七' },
    { suffix: 'dim7', desc: '減七和弦' },
    { suffix: 'aug', desc: '增三和弦' },
    { suffix: 'sus2', desc: '掛留二 (sus2)' },
  ];

  const DIATONIC_ORDER_ARABIC = ['1', '2m', '3m', '4', '5', '6m', '1maj7', '4maj7', '57', '6m7', '1/3', '4/5', '5/7'];
  const SLASH_BASS_NUM = ['3', '5', '7', 'b7', '5#', '4#', '2', '4', '6', '1'];
  const SLASH_BASS_ROMAN = ['III', 'V', 'VII', 'bVII', 'V#', 'IV#', 'II', 'IV', 'VI', 'I'];
  const SLASH_BASS_LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'F#', 'G#', 'Bb', 'Eb'];

  function normalizeChordText(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    s = s.replace(/♯/g, '#').replace(/♭/g, 'b').replace(/⁷/g, '7');
    // Normalize lowercase letter chords (cm7 -> Cm7, bm7 -> Bm7), but preserve degree flats (b3, b7, bIII)
    if (!/^b(?:[1-7]|VII|III|VI|IV|II|V|I)/i.test(s)) {
      s = s.replace(/^([#b]?)([a-g])/, (_m, acc, letCh) => `${acc}${letCh.toUpperCase()}`);
    }
    s = s.replace(/\/([#b]?)([a-g])([#b]?)$/, (_m, acc1, letCh, acc2) => `/${acc1}${letCh.toUpperCase()}${acc2}`);
    return s;
  }

  function escapeChordHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function splitDegreeDom7(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    const m = s.match(/^([#b]?[1-7])(?:7|⁷)((?:sus[24]|add\d+|b5|#5|b9|#9)?(?:\/.*)?)$/);
    if (!m) return null;
    return { prefix: m[1], sup: '7', suffix: m[2] || '' };
  }

  function formatChordHTML(raw) {
    const parts = splitDegreeDom7(raw);
    if (!parts) return escapeChordHTML(raw);
    return `${escapeChordHTML(parts.prefix)}<sup class="chord-dom7-sup">${parts.sup}</sup>${escapeChordHTML(parts.suffix)}`;
  }

  function formatChordSVGInner(raw, fontSize = 17) {
    const parts = splitDegreeDom7(raw);
    if (!parts) return escapeChordHTML(raw);
    const fs = Number(fontSize) || 17;
    const supFs = Math.round(fs * 0.64 * 10) / 10;
    const dyUp = Math.round(fs * 0.34 * 10) / 10;
    const tail = parts.suffix
      ? `<tspan dy="${dyUp}" font-size="${fs}">${escapeChordHTML(parts.suffix)}</tspan>`
      : '';
    return `${escapeChordHTML(parts.prefix)}<tspan dy="-${dyUp}" font-size="${supFs}">${parts.sup}</tspan>${tail}`;
  }

  function isValidChordText(raw) {
    const s = normalizeChordText(raw);
    if (!s) return true; // empty clears slot
    if (/[+=?!@$%^&*{};:'"<>]/.test(s) && !/^\s*[A-G1-7IV]+.*\+(?:\d*|$)/.test(s)) {
      // Allow + as aug marker (e.g. C+, 5+) unless combined with '=' or non-chord characters
      if (/[=]/.test(s) || /\+=/.test(s)) return false;
    }
    if (/[=]/.test(s) || /\+=/.test(s)) return false;
    return CHORD_VALID_RE.test(s);
  }

  function getChordSuggestions(raw, _keyStr = 'C', notationMode = 'arabic') {
    const q = normalizeChordText(raw);
    if (!q) {
      const list = notationMode === 'roman'
        ? ['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'Imaj7', 'IVmaj7', 'V7', 'I/III', 'IV/V', 'V/VII']
        : DIATONIC_ORDER_ARABIC;
      return list.map((c) => ({ chord: c, desc: '常用順階和弦' }));
    }

    const slashIdx = q.indexOf('/');
    if (slashIdx > 0) {
      const head = q.slice(0, slashIdx);
      const tail = q.slice(slashIdx + 1);
      if (!isValidChordText(head)) return [];
      const isNum = /^[#b]?[1-7]/.test(head);
      const isRom = /^[#b]?(VII|III|VI|IV|II|V|I)/.test(head);
      const pool = isNum ? SLASH_BASS_NUM : isRom ? SLASH_BASS_ROMAN : SLASH_BASS_LETTERS;
      const results = [];
      if (tail && isValidChordText(q)) {
        results.push({ chord: q, desc: '輸入轉位低音' });
        if (!/[#b]$/.test(tail) && !/^[#b]/.test(tail)) {
          results.push({ chord: `${head}/${tail}#`, desc: '升低音轉位' });
          results.push({ chord: `${head}/${tail}b`, desc: '降低音轉位' });
        }
      }
      pool
        .filter((b) => !tail || b.toLowerCase().startsWith(tail.toLowerCase()))
        .forEach((b) => {
          const full = `${head}/${b}`;
          if (!results.some((r) => r.chord === full)) {
            results.push({ chord: full, desc: '轉位低音' });
          }
        });
      return results;
    }

    const numMatch = q.match(/^([#b]?[1-7][#b]?)(.*)$/);
    if (numMatch) {
      const root = numMatch[1];
      const typedSuffix = numMatch[2];
      const degNum = Number(root.replace(/[#b]/g, ''));
      let ordered = [...DEGREE_FAMILY];
      if (degNum === 2 || degNum === 3 || degNum === 6) {
        ordered.sort((a, b) => {
          const score = (x) => (x.suffix === 'm' ? 0 : x.suffix === 'm7' ? 1 : x.suffix === '' ? 2 : 5);
          return score(a) - score(b);
        });
      } else if (degNum === 5) {
        ordered.sort((a, b) => {
          const score = (x) => (x.suffix === '' ? 0 : x.suffix === '7' ? 1 : x.suffix === 'sus4' ? 2 : x.suffix === '7sus4' ? 3 : 5);
          return score(a) - score(b);
        });
      }
      const baseList = ordered.map((item) => ({ chord: `${root}${item.suffix}`, desc: item.desc }));
      baseList.push(
        { chord: `${root}/${degNum === 1 ? '3' : degNum === 4 ? '5' : degNum === 5 ? '7' : String(((degNum + 1) % 7) + 1)}`, desc: '三音轉位' },
        { chord: `${root}/${String(((degNum + 3) % 7) + 1)}`, desc: '五音轉位' }
      );
      if (!typedSuffix) return baseList;
      const filtered = baseList.filter((item) => item.chord.slice(root.length).toLowerCase().startsWith(typedSuffix.toLowerCase()));
      if (isValidChordText(q) && !filtered.some((item) => item.chord === q)) {
        filtered.unshift({ chord: q, desc: '自訂輸入和弦' });
      }
      return filtered;
    }

    const romMatch = q.match(/^([#b]?(?:VII|III|VI|IV|II|V|I)[#b]?)(.*)$/);
    if (romMatch) {
      const root = romMatch[1];
      const typedSuffix = romMatch[2];
      const list = DEGREE_FAMILY.map((item) => ({ chord: `${root}${item.suffix}`, desc: item.desc }));
      const filtered = list.filter((item) => !typedSuffix || item.chord.slice(root.length).toLowerCase().startsWith(typedSuffix.toLowerCase()));
      if (typedSuffix && isValidChordText(q) && !filtered.some((item) => item.chord === q)) {
        filtered.unshift({ chord: q, desc: '自訂輸入和弦' });
      }
      return filtered;
    }

    const letMatch = q.match(/^([A-G][#b]?)(.*)$/);
    if (letMatch) {
      const root = letMatch[1];
      const typedSuffix = letMatch[2];
      const list = DEGREE_FAMILY.map((item) => ({ chord: `${root}${item.suffix}`, desc: item.desc }));
      const filtered = list.filter((item) => !typedSuffix || item.chord.slice(root.length).toLowerCase().startsWith(typedSuffix.toLowerCase()));
      if (typedSuffix && isValidChordText(q) && !filtered.some((item) => item.chord === q)) {
        filtered.unshift({ chord: q, desc: '自訂輸入和弦' });
      }
      return filtered;
    }

    return [];
  }

  function applyAccidentalToChord(raw, accAction = 'sharp') {
    const s = normalizeChordText(raw);
    if (!s) return s;

    const nextAcc = (curAcc) => {
      if (accAction === 'natural') return '';
      if (accAction === 'sharp') return curAcc === 'b' ? '' : '#';
      if (accAction === 'flat') return curAcc === '#' ? '' : 'b';
      return curAcc;
    };

    const degMatch = s.match(/^([#b]?)([1-7])([#b]?)(.*)$/);
    if (degMatch) {
      const curAcc = degMatch[1] || degMatch[3] || '';
      return `${nextAcc(curAcc)}${degMatch[2]}${degMatch[4]}`;
    }

    const romMatch = s.match(/^([#b]?)(VII|III|VI|IV|II|V|I)([#b]?)(.*)$/);
    if (romMatch) {
      const curAcc = romMatch[1] || romMatch[3] || '';
      return `${nextAcc(curAcc)}${romMatch[2]}${romMatch[4]}`;
    }

    const letMatch = s.match(/^([A-G])([#b]?)(.*)$/);
    if (letMatch) {
      return `${letMatch[1]}${nextAcc(letMatch[2])}${letMatch[3]}`;
    }

    return s;
  }

  function applyAccidentalToSlashBass(raw, accAction = 'sharp') {
    const s = normalizeChordText(raw);
    const slashIdx = s.indexOf('/');
    if (slashIdx <= 0) return s;
    const head = s.slice(0, slashIdx);
    const bass = s.slice(slashIdx + 1).trim();
    const nextAcc = (curAcc) => {
      if (accAction === 'natural') return '';
      if (accAction === 'sharp') return curAcc === 'b' ? '' : '#';
      if (accAction === 'flat') return curAcc === '#' ? '' : 'b';
      return curAcc;
    };
    const m = bass.match(/^([#b]?)([1-7]|VII|III|VI|IV|II|V|I|[A-G])([#b]?)$/);
    if (!m) return s;
    const curAcc = m[1] || m[3] || '';
    const next = nextAcc(curAcc);
    return `${head}/${m[2]}${next}`;
  }

  BandChart.ChordInput = {
    isValidChordText,
    normalizeChordText,
    getChordSuggestions,
    splitDegreeDom7,
    formatChordHTML,
    formatChordSVGInner,
    applyAccidentalToChord,
    applyAccidentalToSlashBass,
  };

  // Shared Chord Smart Autocomplete + Anti-Error Validation Helper
  let activeChordMenuEl = null;
  function closeActiveChordMenu() {
    if (activeChordMenuEl && activeChordMenuEl.parentNode) {
      activeChordMenuEl.remove();
    }
    activeChordMenuEl = null;
  }

  function attachChordAutocomplete(inputEl, options = {}) {
    if (!inputEl || inputEl.dataset.chordAcBound) return;
    inputEl.dataset.chordAcBound = '1';

    let lastValidVal = normalizeChordText(inputEl.value || '');
    let items = [];
    let highlightIdx = -1;
    let suppressBlur = false;

    const getKey = () => (typeof options.getKey === 'function' ? options.getKey() : 'C');
    const getNotation = () => (typeof options.getNotation === 'function' ? options.getNotation() : 'arabic');
    const isActive = () => (typeof options.isEnabled === 'function' ? Boolean(options.isEnabled()) : true);

    const updateValidationVisual = () => {
      if (!isActive()) {
        inputEl.classList.remove('is-invalid-chord');
        inputEl.title = '';
        return true;
      }
      const raw = inputEl.value.trim();
      const ok = isValidChordText(raw);
      inputEl.classList.toggle('is-invalid-chord', Boolean(raw) && !ok);
      if (raw && !ok) {
        inputEl.title = '請輸入有效和弦（如 1、1maj7、2m7 或 C、Gm7），不可輸入 += 等非和弦符號';
      } else {
        inputEl.title = '';
      }
      return ok;
    };

    const closeMenu = () => {
      closeActiveChordMenu();
      items = [];
      highlightIdx = -1;
    };

    const renderMenu = () => {
      closeActiveChordMenu();
      if (!isActive()) return;
      const val = inputEl.value.trim();
      if (val && !isValidChordText(val) && getChordSuggestions(val, getKey(), getNotation()).length === 0) {
        const warnMenu = document.createElement('div');
        warnMenu.className = 'chord-suggest-menu is-error-menu';
        warnMenu.innerHTML = `<div class="chord-suggest-err">⚠「${String(val).replace(/</g, '&lt;')}」不是有效和弦</div>`;
        positionMenu(warnMenu);
        document.body.appendChild(warnMenu);
        activeChordMenuEl = warnMenu;
        return;
      }

      const suggestions = getChordSuggestions(val, getKey(), getNotation()).slice(0, 12);
      if (suggestions.length === 0) return;

      items = suggestions;
      if (highlightIdx >= items.length) highlightIdx = 0;

      const menu = document.createElement('div');
      menu.className = 'chord-suggest-menu';
      suggestions.forEach((sug, idx) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = `chord-suggest-item ${idx === highlightIdx ? 'is-highlighted' : ''}`;
        row.innerHTML = `<strong>${formatChordHTML(sug.chord)}</strong><span>${sug.desc}</span>`;
        row.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          suppressBlur = true;
          pickSuggestion(sug.chord);
          setTimeout(() => {
            suppressBlur = false;
          }, 0);
        });
        menu.appendChild(row);
      });

      positionMenu(menu);
      document.body.appendChild(menu);
      activeChordMenuEl = menu;
    };

    const positionMenu = (menu) => {
      const rect = inputEl.getBoundingClientRect();
      menu.style.minWidth = `${Math.max(158, Math.round(rect.width))}px`;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < 210 && rect.top > 200;
      menu.style.left = `${Math.max(6, Math.min(window.innerWidth - 190, rect.left))}px`;
      if (openUp) {
        menu.style.bottom = `${window.innerHeight - rect.top + 4}px`;
        menu.style.top = 'auto';
      } else {
        menu.style.top = `${rect.bottom + 4}px`;
        menu.style.bottom = 'auto';
      }
    };

    const pickSuggestion = (chordStr) => {
      inputEl.value = chordStr;
      lastValidVal = chordStr;
      inputEl.classList.remove('is-invalid-chord');
      closeMenu();
      options.onSelect?.(chordStr);
    };

    inputEl.addEventListener('focus', () => {
      lastValidVal = normalizeChordText(inputEl.value || '');
      updateValidationVisual();
      renderMenu();
    });

    inputEl.addEventListener('input', () => {
      updateValidationVisual();
      highlightIdx = -1;
      renderMenu();
    });

    inputEl.addEventListener('keydown', (e) => {
      if (!isActive()) return;
      if (activeChordMenuEl && items.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          highlightIdx = (highlightIdx + 1) % items.length;
          renderMenu();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          highlightIdx = highlightIdx <= 0 ? items.length - 1 : highlightIdx - 1;
          renderMenu();
          return;
        }
        if (e.key === 'Enter' && highlightIdx >= 0 && items[highlightIdx]) {
          e.preventDefault();
          e.stopImmediatePropagation();
          pickSuggestion(items[highlightIdx].chord);
          return;
        }
      }
      if (e.key === 'Escape') {
        closeMenu();
      } else if (e.key === 'Enter') {
        const val = inputEl.value.trim();
        if (val && !isValidChordText(val)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          options.onInvalid?.(val);
          return;
        }
        if (val) {
          const norm = normalizeChordText(val);
          inputEl.value = norm;
          lastValidVal = norm;
        } else {
          lastValidVal = '';
        }
        closeMenu();
      }
    });

    inputEl.addEventListener('blur', () => {
      if (suppressBlur) return;
      closeMenu();
      if (!isActive()) return;
      const val = inputEl.value.trim();
      if (val && !isValidChordText(val)) {
        options.onInvalid?.(val);
        inputEl.value = lastValidVal;
        inputEl.classList.remove('is-invalid-chord');
        options.onRevert?.(lastValidVal);
      } else {
        const norm = normalizeChordText(val);
        if (val && norm !== val) inputEl.value = norm;
        lastValidVal = norm;
      }
    });

    return { closeMenu, updateValidationVisual };
  }

  function normalizeInstrumentKind(label) {
    let s = String(label || '').trim().toLowerCase();
    s = s.replace(/\s+(in|only|out)$/i, '').trim();
    if (s === 'roll cymbal' || s === 'rc') return 'roll-cymbal';
    if (s === 'crossstick' || s === 'cross stick' || /^dr(\b|\s*:)/.test(s) || s.includes('drum')) return 'drum';
    if (s === 'bs' || s === 'ba' || s.includes('bass')) return 'bass';
    if (s === 'pi' || s.includes('piano')) return 'piano';
    if (s === 'kb' || s.includes('key')) return 'kb';
    if (s === 'pd' || s.includes('pad')) return 'pad';
    if (s === 'ag' || s.includes('acoustic')) return 'ag';
    if (s === 'eg' || s.includes('electric')) return 'eg';
    return null;
  }

  BandChart.normalizeInstrumentKind = normalizeInstrumentKind;

  BandChart.ChordUI = {
    attachChordAutocomplete,
    closeActiveChordMenu,
  };
})(window);
