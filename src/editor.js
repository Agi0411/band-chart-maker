(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getSixteenthStemTargets(pageElements) {
    const targets = [];
    if (!Array.isArray(pageElements)) return targets;
    const slotXs = BandChart.SVG.SIXTEENTH_SLOT_X || [8, 18.5, 29, 39.5];
    for (const el of pageElements) {
      if (el.type !== 'sixteenth' || el.patternId === '0') continue;
      const scale = el.scale || 1;
      const pxPerUnit = (27 * scale) / 48;
      const slots = BandChart.SVG.getPatternNoteSlots(el.patternId);
      const scaleY = Math.round((el.y + 13 * scale) * 10) / 10;
      for (const s of slots) {
        const stemX = Math.round((el.x + (slotXs[s] - 24) * pxPerUnit) * 10) / 10;
        targets.push({ x: stemX, y: scaleY, parentId: el.id, slot: s });
      }
    }
    return targets;
  }

  /**
   * Computes magnetic snap coordinates on the 9x6x(4x4) chart grid.
   */
  function snapPointForType(x, y, type, pageElements = null, layoutInput = null) {
    const G = BandChart.GRID;
    const layout = layoutInput || BandChart.computePageLayout();
    const cx = Math.max(12, Math.min(layout.pageWidth - 12, x));
    const cy = Math.max(12, Math.min(layout.pageHeight - 12, y));

    const firstRowTop = layout.rows[0] ? layout.rows[0].top : G.top;
    const lastRowBottom = layout.rows[layout.rows.length - 1]
      ? layout.rows[layout.rows.length - 1].bottom
      : G.top + G.rows * G.rowStride;

    const inGridArea = cy >= firstRowTop - 32 && cy <= lastRowBottom + 16;
    if (!inGridArea) {
      return { x: cx, y: cy };
    }

    const barIdx = BandChart.findNearestBarIndexForCoords(layout, cx, cy);
    const barObj = layout.bars[barIdx];
    const rowObj = layout.rows[barObj.row];
    const rowTop = barObj.top;
    const barLeft = barObj.left;

    const distLeft = Math.abs(cx - barObj.left);
    const distRight = Math.abs(cx - barObj.right);
    const barlineX = distLeft <= distRight ? barObj.left : barObj.right;

    const beatWidth = barObj.width / G.subCols;
    const eighthWidth = barObj.width / 8;
    let slot8 = Math.floor((cx - barLeft) / eighthWidth);
    slot8 = Math.max(0, Math.min(7, slot8));
    const eighthStartX = barLeft + slot8 * eighthWidth + 2;

    let beat = Math.floor((cx - barLeft) / beatWidth);
    beat = Math.max(0, Math.min(G.subCols - 1, beat));
    const beatStartX = barLeft + beat * beatWidth + 3;
    const beatCenterX = barLeft + beat * beatWidth + beatWidth / 2;

    const sub16W = beatWidth / 4;
    let sub16 = Math.floor((cx - barLeft - beat * beatWidth) / sub16W);
    sub16 = Math.max(0, Math.min(3, sub16));
    const sub16CenterX = barLeft + beat * beatWidth + (sub16 + 0.5) * sub16W;

    const subH = BandChart.GRID_UNIT_H;
    const subRowCount = Math.max(1, barObj.hUnits || G.subRows);
    let subRow = Math.floor((cy - rowTop) / subH);
    subRow = Math.max(0, Math.min(subRowCount - 1, subRow));
    const subRowCenterY = rowTop + subRow * subH + subH / 2;
    const rhythmThirdY = rowTop + Math.max(36, Math.round((barObj.height || G.rowHeight) * 0.46));

    switch (type) {
      case 'section':
        return { x: barLeft + 2, y: rowTop - 26 };
      case 'volta':
        return { x: barLeft, y: rowTop - 26 };
      case 'skip-bar':
        return { x: barLeft, y: rowTop };
      case 'modulation':
        return { x: barlineX, y: rowTop - 27 };
      case 'expression':
      case 'tempo-feel':
        return { x: Math.max(barLeft + 2, Math.min(barObj.right - 36, cx)), y: cy < rowTop ? rowTop - 25 : Math.min(barObj.bottom - 14, cy) };
      case 'hairpin':
        return { x: barLeft + 4, y: cy < rowTop ? rowTop - 16 : Math.min(barObj.bottom - 16, rowTop + barObj.height - 22) };
      case 'repeat':
        return { x: barlineX, y: rowTop };
      case 'timesig':
        return { x: Math.min(barlineX, rowObj.right - 26) + 12, y: rowTop + barObj.height / 2 };
      case 'sixteenth':
        return { x: beatCenterX, y: rhythmThirdY };
      case 'rest':
        return { x: beatCenterX, y: subRowCenterY };
      case 'accidental':
        return { x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10 };
      case 'dot':
        return { x: Math.round(cx * 10) / 10, y: Math.round(cy * 10) / 10 };
      case 'jianpu': {
        const stems = getSixteenthStemTargets(pageElements);
        let bestStem = null;
        let bestDist = 14;
        for (const st of stems) {
          if (Math.abs(st.y - cy) > 45 && Math.abs(st.y - (rhythmThirdY + 13)) > 45) continue;
          const d = Math.abs(st.x - cx);
          if (d < bestDist && Math.abs(cy - st.y) < 30) {
            bestDist = d;
            bestStem = st;
          }
        }
        if (bestStem) {
          return { x: bestStem.x, y: bestStem.y };
        }
        return { x: sub16CenterX, y: subRowCenterY };
      }
      case 'instrument': {
        const instY = cy <= rowTop + 26
          ? rowTop + 26
          : Math.max(rowTop + 24, Math.min(barObj.bottom - 14, rowTop + subRow * subH + 3));
        const instX = Math.max(barLeft + 4, Math.min(barObj.right - 26, cx));
        return { x: Math.round(instX * 10) / 10, y: Math.round(instY * 10) / 10 };
      }
      case 'chord': {
        const chordSub = BandChart._chordGridSubdiv === 16 ? 16 : 8;
        const cSlotW = barObj.width / chordSub;
        const cSlot = Math.max(0, Math.min(chordSub - 1, Math.floor((cx - barLeft) / cSlotW)));
        return { x: Math.round((barLeft + cSlot * cSlotW + 2) * 10) / 10, y: rowTop + 12 };
      }
      default:
        return { x: cx, y: cy };
    }
  }

  function renderTemplateSVG(showInnerGrid, song = null, layoutInput = null, includeScreenHelpers = true, chordSubdiv = 8) {
    const G = BandChart.GRID;
    const layout = layoutInput || BandChart.computePageLayout(song);
    const W = layout.pageWidth;
    const H = layout.pageHeight;
    const subdiv = chordSubdiv === 16 ? 16 : 8;

    let gridLines = '';
    for (let r = 0; r < layout.rows.length; r++) {
      const rowObj = layout.rows[r];
      const yTop = rowObj.top;
      const startBarNum = rowObj.bars[0] ? rowObj.bars[0].index + 1 : 1;
      if (includeScreenHelpers) {
        gridLines += `<text class="no-print bar-num-hint" x="${G.left - 10}" y="${yTop + 13}" text-anchor="end" font-size="10" fill="#94a3b8" font-family="ui-sans-serif, system-ui">${startBarNum}</text>`;
      }

      if (includeScreenHelpers) {
        // Semi-transparent 8th-note (or switchable 16th-note syncopation) beat helper lines
        let stripHtml = `<g class="no-print chord-top-strip">`;
        stripHtml += `<line x1="${rowObj.left}" y1="${yTop + 20}" x2="${rowObj.right}" y2="${yTop + 20}" stroke="rgba(86, 69, 212, 0.22)" stroke-width="0.8" stroke-dasharray="2 2"/>`;
        const subLabels8 = ['1', '&', '2', '&', '3', '&', '4', '&'];
        const subLabels16 = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
        for (let b = 0; b < rowObj.bars.length; b++) {
          const barObj = rowObj.bars[b];
          const slotW = barObj.width / subdiv;
          for (let sc = 0; sc <= subdiv; sc++) {
            const sx = barObj.left + sc * slotW;
            const isMain = sc === 0 || sc === subdiv;
            const stepPerBeat = subdiv / 4;
            const isBeat = sc % stepPerBeat === 0;
            const isEighth = subdiv === 16 && sc % 2 === 0;
            if (!isMain) {
              if (isBeat) {
                // Quarter-beat semi-transparent guide across entire measure height
                stripHtml += `<line x1="${sx}" y1="${yTop}" x2="${sx}" y2="${barObj.bottom}" stroke="rgba(86, 69, 212, 0.2)" stroke-width="0.9"/>`;
              } else if (subdiv === 8 || isEighth) {
                // 8th-note (&) semi-transparent dashed helper line across entire measure height
                stripHtml += `<line x1="${sx}" y1="${yTop}" x2="${sx}" y2="${barObj.bottom}" stroke="rgba(86, 69, 212, 0.22)" stroke-width="0.85" stroke-dasharray="3 3"/>`;
              } else {
                // 16th-note syncopation (e / a) semi-transparent helper line across entire measure height
                stripHtml += `<line x1="${sx}" y1="${yTop}" x2="${sx}" y2="${barObj.bottom}" stroke="rgba(0, 117, 222, 0.24)" stroke-width="0.75" stroke-dasharray="1.5 2.5"/>`;
              }
            }
            if (sc < subdiv) {
              const lbl = subdiv === 16 ? subLabels16[sc] : subLabels8[sc];
              const lblFill = isBeat
                ? 'rgba(86, 69, 212, 0.45)'
                : isEighth || subdiv === 8
                ? 'rgba(86, 69, 212, 0.34)'
                : 'rgba(0, 117, 222, 0.42)';
              if (subdiv === 8 || barObj.width >= 100 || sc % 2 === 0 || sc % 2 === 1) {
                stripHtml += `<text x="${sx + 2.5}" y="${yTop + 8}" font-size="${subdiv === 16 ? '6' : '7'}" font-family="ui-monospace, monospace" font-weight="600" fill="${lblFill}">${lbl}</text>`;
              }
            }
          }
        }
        stripHtml += '</g>';
        gridLines += stripHtml;
      }

      for (let b = 0; b < rowObj.bars.length; b++) {
        const barObj = rowObj.bars[b];
        if (showInnerGrid) {
          for (let sr = 1; sr < barObj.hUnits; sr++) {
            const ly = barObj.top + sr * BandChart.GRID_UNIT_H;
            gridLines += `<line x1="${barObj.left}" y1="${ly}" x2="${barObj.right}" y2="${ly}" stroke="#e5e7eb" stroke-width="0.9"/>`;
          }
          const beatW = barObj.width / 4;
          for (let sc = 1; sc < 4; sc++) {
            const lx = barObj.left + sc * beatW;
            gridLines += `<line x1="${lx}" y1="${barObj.top}" x2="${lx}" y2="${barObj.bottom}" stroke="#e5e7eb" stroke-width="0.9"/>`;
          }
        }
        if (Math.abs(barObj.height - G.rowHeight) > 0.5 && !showInnerGrid) {
          gridLines += `<line x1="${barObj.left}" y1="${barObj.bottom}" x2="${barObj.right}" y2="${barObj.bottom}" stroke="#cbd5e1" stroke-width="1"/>`;
        }
      }

      // Solid black top border across the row's bars
      gridLines += `<line x1="${rowObj.left}" y1="${yTop}" x2="${rowObj.right}" y2="${yTop}" stroke="#111827" stroke-width="1.65" stroke-linecap="square"/>`;

      // Vertical barlines (adapting to each bar's height)
      for (let b = 0; b <= rowObj.bars.length; b++) {
        const bx = b < rowObj.bars.length ? rowObj.bars[b].left : rowObj.right;
        const leftBar = b > 0 ? rowObj.bars[b - 1] : null;
        const rightBar = b < rowObj.bars.length ? rowObj.bars[b] : null;
        const yBottom = Math.max(leftBar ? leftBar.bottom : yTop, rightBar ? rightBar.bottom : yTop);
        gridLines += `<line x1="${bx}" y1="${yTop}" x2="${bx}" y2="${yBottom}" stroke="#111827" stroke-width="1.65" stroke-linecap="square"/>`;
      }
    }

    const titleLineX2 = Math.max(420, W - 198);
    return `<svg class="template-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <text x="${G.left + 2}" y="38" font-family="Georgia, 'Noto Serif TC', serif" font-size="16" fill="#111827">Key =</text>
      <text x="${G.left + 2}" y="64" font-family="Georgia, 'Noto Serif TC', serif" font-size="16" fill="#111827">Tempo =</text>
      <line x1="236" y1="58" x2="${titleLineX2}" y2="58" stroke="#111827" stroke-width="1.6"/>
      ${gridLines}
    </svg>`;
  }

  function estimateMarkerWidth(el) {
    if (el.type === 'tempo-feel') return 62;
    const txt = el.type === 'modulation' ? `↗ Key = ${el.keyText || 'D'}` : String(el.text || '');
    return Math.max(22, txt.length * 7.6 + 8);
  }

  /**
   * Ensures marker tags (instrument, section, modulation, expression, tempo-feel) do not overlap one another.
   * Instrument markers remain inside their target measure box.
   */
  function resolveNonOverlappingMarkerPos(
    candX,
    candY,
    text,
    pageElements,
    excludeId = null,
    type = 'instrument',
    layoutInput = null
  ) {
    const layout = layoutInput || BandChart.computePageLayout();
    const width = estimateMarkerWidth({ type, text, keyText: text });
    const markerTypes = new Set(['instrument', 'section', 'modulation', 'expression', 'tempo-feel']);
    const peers = (pageElements || [])
      .filter((p) => markerTypes.has(p.type) && p.id !== excludeId)
      .map((p) => {
        const pw = estimateMarkerWidth(p);
        const px = p.type === 'modulation' ? p.x - pw / 2 : p.x;
        return { left: px, right: px + pw, y: p.y };
      });

    if (type === 'instrument') {
      const barIdx = BandChart.findNearestBarIndexForCoords(layout, candX, candY);
      const barObj = layout.bars[barIdx];
      const minX = barObj.left + 4;
      const maxX = Math.max(minX, barObj.right - width - 3);
      let x = Math.max(minX, Math.min(maxX, candX));
      let y = Math.max(barObj.top + 25, Math.min(barObj.bottom - 14, candY));

      for (let lane = 0; lane < 4; lane++) {
        let shifted = true;
        let guard = 0;
        while (shifted && guard++ < 20) {
          shifted = false;
          for (const p of peers) {
            if (Math.abs(y - p.y) < 12 && x < p.right + 5 && x + width + 5 > p.left) {
              x = Math.round((p.right + 6) * 10) / 10;
              shifted = true;
            }
          }
        }
        if (x <= maxX) break;
        x = minX;
        y = Math.min(barObj.bottom - 14, y + 14);
      }

      return {
        x: Math.max(minX, Math.min(maxX, Math.round(x * 10) / 10)),
        y: Math.max(barObj.top + 25, Math.min(barObj.bottom - 14, Math.round(y * 10) / 10)),
      };
    }

    let x = candX;
    let y = candY;
    const maxRight = layout.pageWidth - 40 - width;

    for (let lane = 0; lane < 3; lane++) {
      let shifted = true;
      let guard = 0;
      while (shifted && guard++ < 20) {
        shifted = false;
        for (const p of peers) {
          if (Math.abs(y - p.y) < 13 && x < p.right + 6 && x + width + 6 > p.left) {
            x = Math.round((p.right + 7) * 10) / 10;
            shifted = true;
          }
        }
      }
      if (x <= maxRight) break;
      x = Math.max(BandChart.GRID.left + 2, candX);
      y -= 14;
    }

    return {
      x: Math.max(8, Math.min(layout.pageWidth - width - 6, Math.round(x * 10) / 10)),
      y: Math.max(10, Math.round(y * 10) / 10),
    };
  }

  function buildElementInnerHTML(el, settings) {
    const color = el.color || '#111827';
    switch (el.type) {
      case 'chord': {
        const fs = el.fontSize || 17;
        const fw = el.bold === false ? 500 : 700;
        const html = BandChart.ChordInput?.formatChordHTML
          ? BandChart.ChordInput.formatChordHTML(el.text || 'C')
          : escapeHTML(el.text || 'C');
        return `<div class="el-chord" style="font-size:${fs}px;font-weight:${fw};color:${color}">${html}</div>`;
      }
      case 'section': {
        const isSolid = el.style === 'solid';
        const bg = isSolid ? color : '#ffffff';
        const fg = isSolid ? '#ffffff' : color;
        const border = `1.5px solid ${color}`;
        return `<div class="el-section" style="background:${bg};color:${fg};border:${border}">${escapeHTML(el.text || 'Verse')}</div>`;
      }
      case 'instrument': {
        const txt = String(el.text || 'Pad');
        const normKind = BandChart.normalizeInstrumentKind || BandChart.Audio?.normalizeInstrumentKind;
        const isDrum = normKind?.(txt) === 'drum';
        const hasDrumNotation =
          isDrum && el.showDrumNotation !== false && BandChart.SVG?.hasAnyDrumHit?.(el.drumPattern);
        const hasZhuozhuo =
          !isDrum && el.melodyMode !== 'chord' && Array.isArray(el.melodyPattern) && el.melodyPattern.some(Boolean);
        if (hasZhuozhuo || hasDrumNotation) {
          const cleanLabel = txt.replace(/[：:]\s*$/, '');
          const prefixText = isDrum
            ? /cross\s*stick/i.test(cleanLabel) && !/^dr\b/i.test(cleanLabel)
              ? 'CS：'
              : 'Dr：'
            : `${cleanLabel}：`;
          const barW = el._barWidth || BandChart.GRID.barWidth;
          const barLeft = el._barLeft !== undefined ? el._barLeft : el.x;
          const shiftX = Math.round((barLeft + 4 - el.x) * 10) / 10;
          const rowW = Math.max(88, Math.round(barW - 8));
          const prefixEstW = Array.from(prefixText).reduce(
            (acc, ch) => acc + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 11.5 : 7),
            4
          );
          const svgW = Math.max(54, Math.round(rowW - prefixEstW));
          const svgHtml = hasDrumNotation
            ? BandChart.SVG.renderDrumBarNotationSVG(el.drumPattern, {
                width: svgW,
                height: 28,
                color,
              })
            : BandChart.SVG.renderZhuozhuoBarMelodySVG(el.melodyPattern, {
                width: svgW,
                height: 22,
                color,
                fontSize: 9.5,
              });
          return `<div class="el-instrument el-instrument-inline" style="color:${color};margin-left:${shiftX}px;width:${rowW}px;"><span class="el-inst-prefix">${escapeHTML(prefixText)}</span><div class="el-inst-zhuozhuo ${hasDrumNotation ? 'is-drum-score' : ''}">${svgHtml}</div></div>`;
        }
        return `<div class="el-instrument" style="color:${color}"><div>${escapeHTML(txt)}</div></div>`;
      }
      case 'rest': {
        const scale = el.scale || 1;
        const w = Math.round(20 * scale);
        const h = Math.round(23 * scale);
        return `<div class="el-rest" style="width:${w}px;height:${h}px">${BandChart.SVG.renderRestSVG(el.restId, color)}</div>`;
      }
      case 'accidental': {
        const scale = el.scale || 1;
        const w = Math.round(16 * scale);
        const h = Math.round(19 * scale);
        return `<div class="el-accidental" style="width:${w}px;height:${h}px">${BandChart.SVG.renderAccidentalSVG(el.accId || 'sharp', color)}</div>`;
      }
      case 'dot': {
        const scale = el.scale || 1;
        const sz = Math.round(12 * scale);
        return `<div class="el-dot" style="width:${sz}px;height:${sz}px">${BandChart.SVG.renderRhythmDotSVG(color)}</div>`;
      }
      case 'jianpu': {
        const scale = el.scale || 1;
        const w = Math.round(16 * scale);
        const h = Math.round(20 * scale);
        return `<div class="el-jianpu" style="width:${w}px;height:${h}px">${BandChart.SVG.renderStandaloneJianpuSVG(el.text || '1', color)}</div>`;
      }
      case 'sixteenth': {
        const scale = el.scale || 1;
        const showNums = el.showNumbers !== undefined ? el.showNumbers : settings.showPatternNumbers;
        const style = el.notationStyle || settings.sixteenthStyle || 'sustained';
        const scales = Array.isArray(el.scales) ? el.scales : [];
        const hasScales = scales.some((s) => String(s || '').trim() !== '');
        const baseH = hasScales ? (showNums ? 31 : 25) : showNums ? 23 : 16;
        const w = Math.round(27 * scale);
        const h = Math.round(baseH * scale);
        return `<div class="el-sixteenth" style="width:${w}px;height:${h}px">${BandChart.SVG.renderSixteenthPatternSVG(el.patternId, {
          color,
          notationStyle: style,
          showNumbers: showNums,
          scales,
          scaleColor: el.scaleColor || '#1d4ed8',
        })}</div>`;
      }
      case 'timesig': {
        const scale = el.scale || 1;
        return `<div class="el-timesig" style="color:${color};transform:scale(${scale})">
          <span>${escapeHTML(el.numerator || '4')}</span>
          <span>${escapeHTML(el.denominator || '4')}</span>
        </div>`;
      }
      case 'repeat': {
        const signId = el.signId;
        if (signId === 'ds' || signId === 'dc' || signId === 'fine' || signId === 'to-coda') {
          if (signId === 'to-coda') {
            return `<div class="el-nav-text el-nav-tocoda" style="color:${color}"><span>${escapeHTML(el.text || 'To Coda')}</span><span class="inline-svg-icon">${BandChart.SVG.renderRepeatSignSVG('coda', color)}</span></div>`;
          }
          const textMap = {
            ds: 'D.S. al Coda',
            dc: 'D.C. al Fine',
            fine: 'Fine',
          };
          return `<div class="el-nav-text" style="color:${color}">${escapeHTML(el.text || textMap[signId] || signId)}</div>`;
        }
        if (signId === 'segno' || signId === 'coda') {
          return `<div class="el-nav-symbol" style="width:28px;height:28px">${BandChart.SVG.renderRepeatSignSVG(signId, color)}</div>`;
        }
        const barH = el._barHeight || BandChart.GRID.rowHeight;
        return `<div class="el-repeat-bar" style="height:${barH}px">${BandChart.SVG.renderRepeatSignSVG(signId, color)}</div>`;
      }
      case 'volta': {
        const spanBars = Math.max(0.5, Math.min(6, Number(el.spanBars) || 1));
        const baseW = el._barWidth || BandChart.GRID.barWidth;
        const width = Math.round(spanBars * baseW);
        return `<div class="el-volta" style="width:${width}px;border-color:${color};color:${color}">
          <span class="el-volta-label">${escapeHTML(el.label || '1.')}</span>
          <span class="el-volta-bars-badge no-print">${spanBars}小節</span>
          <span class="el-volta-resize no-print" title="左右拖曳調整 1房/2房 寬度（每格 0.5 小節）" data-resize-id="${el.id}"></span>
        </div>`;
      }
      case 'skip-bar': {
        const spanBars = Math.max(1, Math.min(6, Number(el.spanBars) || 1));
        const baseW = el._barWidth || BandChart.GRID.barWidth;
        const barH = el._barHeight || BandChart.GRID.rowHeight;
        const width = Math.round(spanBars * baseW);
        return `<div class="el-skip-bar" style="width:${width}px;height:${barH}px">${BandChart.SVG.renderSkipBarSVG(spanBars, color)}</div>`;
      }
      case 'modulation': {
        return `<div class="el-modulation" style="border-color:${color};color:${color}">
          <span class="mod-arrow">↗</span>
          <span>Key = ${escapeHTML(el.keyText || 'D')}</span>
        </div>`;
      }
      case 'expression': {
        const cls = el.italic ? 'el-expression is-italic' : 'el-expression';
        return `<div class="${cls}" style="color:${color}">${escapeHTML(el.text || 'Free Tempo')}</div>`;
      }
      case 'tempo-feel': {
        const scale = el.scale || 1;
        const w = Math.round(64 * scale);
        const h = Math.round(24 * scale);
        return `<div class="el-tempo-feel" style="width:${w}px;height:${h}px">${BandChart.SVG.renderTempoFeelSVG(el.feel || 'half', color)}</div>`;
      }
      case 'hairpin': {
        const spanBars = Math.max(0.5, Math.min(6, Number(el.spanBars) || 1));
        const baseW = el._barWidth || BandChart.GRID.barWidth;
        const w = Math.max(40, Math.round(spanBars * baseW * 0.92));
        return `<div class="el-hairpin" style="width:${w}px;height:18px">${BandChart.SVG.renderHairpinSVG(el.dir || 'cresc', w, color)}</div>`;
      }
      default:
        return '';
    }
  }

  /**
   * Computes alignment guide matches (both element-to-element and grid landmarks)
   * and optional magnetic snap when dragging an item.
   */
  function computeAlignment(candX, candY, pageElements, excludeIds, bypassSnap, itemType = null, layoutInput = null) {
    const G = BandChart.GRID;
    const layout = layoutInput || BandChart.computePageLayout();
    const SNAP_THRESHOLD = 5.5;

    // Collect peer element anchor points
    const peerXs = [];
    const peerYs = [];
    for (const el of pageElements) {
      if (excludeIds && excludeIds.has(el.id)) continue;
      peerXs.push({ pos: el.x, y: el.y, kind: 'peer' });
      peerYs.push({ pos: el.y, x: el.x, kind: 'peer' });
    }

    const barIdx = BandChart.findNearestBarIndexForCoords(layout, candX, candY);
    const activeBar = layout.bars[barIdx];
    const activeRow = layout.rows[activeBar.row];

    // Collect grid landmarks tailored to element type & active row layout
    const gridXs = [];
    const beatW = activeBar.width / G.subCols;
    if (itemType === 'chord' || itemType === 'section' || itemType === 'instrument' || itemType === 'volta') {
      for (const bObj of activeRow.bars) {
        const bw = bObj.width / G.subCols;
        for (let sc = 0; sc < G.subCols; sc++) {
          gridXs.push({ pos: bObj.left + sc * bw + 3, guidePos: bObj.left + sc * bw, kind: 'grid' });
        }
      }
    } else if (itemType === 'skip-bar') {
      for (const bObj of activeRow.bars) {
        gridXs.push({ pos: bObj.left, kind: 'grid' });
      }
    } else if (itemType === 'jianpu') {
      const stems = getSixteenthStemTargets(pageElements);
      for (const st of stems) {
        gridXs.push({ pos: st.x, guidePos: st.x, kind: 'peer' });
      }
      for (const bObj of activeRow.bars) {
        const bw = bObj.width / G.subCols;
        const sub16W = bw / 4;
        for (let sc = 0; sc < G.subCols; sc++) {
          gridXs.push({ pos: bObj.left + (sc + 0.5) * bw, kind: 'grid' });
          for (let s16 = 0; s16 < 4; s16++) {
            gridXs.push({ pos: bObj.left + sc * bw + (s16 + 0.5) * sub16W, kind: 'grid' });
          }
        }
      }
    } else {
      for (const bObj of activeRow.bars) {
        gridXs.push({ pos: bObj.left, kind: 'grid' });
      }
      gridXs.push({ pos: activeRow.right, kind: 'grid' });
      for (const bObj of activeRow.bars) {
        const bw = bObj.width / G.subCols;
        for (let sc = 0; sc < G.subCols; sc++) {
          gridXs.push({ pos: bObj.left + (sc + 0.5) * bw, kind: 'grid' });
        }
      }
    }

    const gridYs = [];
    const subH = BandChart.GRID_UNIT_H;
    for (const rowObj of layout.rows) {
      const rowTop = rowObj.top;
      gridYs.push({ pos: rowTop - 26, kind: 'grid' });
      gridYs.push({ pos: rowTop - 10, guidePos: rowTop, kind: 'grid' }); // chord above top line
      gridYs.push({ pos: rowTop, kind: 'grid' });
      gridYs.push({ pos: rowTop + 4, kind: 'grid' }); // instrument inside top of bar
      gridYs.push({ pos: rowTop + Math.round(G.rowHeight / 3), kind: 'grid' }); // 1/3 syncopation line
      gridYs.push({ pos: rowTop + rowObj.height / 2, kind: 'grid' });
      const maxUnits = Math.max(...rowObj.bars.map((b) => b.hUnits || 4));
      for (let sr = 0; sr < maxUnits; sr++) {
        gridYs.push({ pos: rowTop + sr * subH, kind: 'grid' });
        gridYs.push({ pos: rowTop + (sr + 0.5) * subH, kind: 'grid' });
      }
    }

    let snappedX = candX;
    let snappedY = candY;
    let bestDx = SNAP_THRESHOLD + 0.01;
    let bestDy = SNAP_THRESHOLD + 0.01;
    let matchedX = null;
    let matchedY = null;

    if (!bypassSnap) {
      for (const item of peerXs) {
        const d = Math.abs(candX - item.pos);
        if (d < bestDx) {
          bestDx = d;
          matchedX = { pos: item.pos, guidePos: item.pos, kind: 'peer' };
        }
      }
      if (!matchedX) {
        for (const item of gridXs) {
          const d = Math.abs(candX - item.pos);
          if (d < bestDx) {
            bestDx = d;
            matchedX = { pos: item.pos, guidePos: item.guidePos ?? item.pos, kind: 'grid' };
          }
        }
      }
      if (matchedX) snappedX = Math.round(matchedX.pos * 10) / 10;

      for (const item of peerYs) {
        const d = Math.abs(candY - item.pos);
        if (d < bestDy) {
          bestDy = d;
          matchedY = { pos: item.pos, kind: 'peer' };
        }
      }
      if (!matchedY) {
        for (const item of gridYs) {
          const d = Math.abs(candY - item.pos);
          if (d < bestDy) {
            bestDy = d;
            matchedY = { pos: item.pos, kind: 'grid' };
          }
        }
      }
      if (matchedY) snappedY = Math.round(matchedY.pos * 10) / 10;
    }

    const guides = [];
    const tol = 0.6;
    const matchingPeerXs = peerXs.filter((p) => Math.abs(p.pos - snappedX) <= tol);
    if (matchingPeerXs.length > 0) {
      const ys = [snappedY, ...matchingPeerXs.map((p) => p.y)];
      guides.push({ axis: 'x', pos: snappedX, kind: 'peer', min: Math.min(...ys) - 18, max: Math.max(...ys) + 18 });
    } else if (matchedX) {
      guides.push({ axis: 'x', pos: matchedX.guidePos, kind: 'grid', min: 16, max: layout.pageHeight - 16 });
    }

    const matchingPeerYs = peerYs.filter((p) => Math.abs(p.pos - snappedY) <= tol);
    if (matchingPeerYs.length > 0) {
      const xs = [snappedX, ...matchingPeerYs.map((p) => p.x)];
      guides.push({ axis: 'y', pos: snappedY, kind: 'peer', min: Math.min(...xs) - 24, max: Math.max(...xs) + 24 });
    } else if (matchedY) {
      guides.push({ axis: 'y', pos: snappedY, kind: 'grid', min: G.left - 10, max: activeRow.right + 10 });
    }

    return { x: snappedX, y: snappedY, guides };
  }

  class ChartEditor {
    constructor(sheetContainer, store, handwriting, onStateNotify) {
      this.container = sheetContainer;
      this.store = store;
      this.handwriting = handwriting;
      this.onStateNotify = onStateNotify;

      this.toolMode = 'select'; // 'select' | 'bar-select' | 'text' | 'place' | 'pen' | 'highlighter' | 'eraser'
      this.placingTemplate = null;
      this.selectedIds = new Set();
      this.selectedBarRange = null;
      this.activeBarIndex = null;
      this.barAnchorIndex = null;
      this.barDragAnchor = null;
      this.barPasteArmed = false;
      this.explicitStartSelected = false;
      this.layout = BandChart.computePageLayout(this.store.state.song);
      this.zoom = 1;

      this.dragState = null;
      this.marqueeState = null;
      this.panState = null;
      this.pinchState = null;
      this.pinchCooldownUntil = 0;
      this.startBarIndex = 0;
      this.inlineEditor = null;

      this.buildDOM();
      this.bindEvents();
      this.render();
    }

    get selectedId() {
      if (this.selectedIds.size !== 1) return null;
      return this.selectedIds.values().next().value;
    }

    set selectedId(val) {
      this.selectedIds.clear();
      if (val) this.selectedIds.add(val);
    }

    buildDOM() {
      this.container.innerHTML = '';
      this.sheetEl = document.createElement('div');
      this.sheetEl.className = 'sheet-page';
      this.sheetEl.tabIndex = -1;
      this.sheetEl.style.width = `${BandChart.PAGE_WIDTH}px`;
      this.sheetEl.style.height = `${BandChart.PAGE_HEIGHT}px`;
      this.lastTouchTap = { time: 0, x: 0, y: 0 };
      this.touchLongPressTimer = null;
      this.touchStartPt = null;

      this.templateLayer = document.createElement('div');
      this.templateLayer.className = 'template-layer';

      // Header inputs on sheet
      this.headerInputsLayer = document.createElement('div');
      this.headerInputsLayer.className = 'header-inputs-layer';
      this.headerInputsLayer.innerHTML = `
        <input type="text" class="sheet-key-input" placeholder="C" aria-label="調性 Key" />
        <input type="text" class="sheet-tempo-input" placeholder="120" aria-label="拍速 Tempo" />
        <input type="text" class="sheet-title-input" placeholder="輸入歌名..." aria-label="歌名 Song Title" />
      `;

      this.defaultRestsLayer = document.createElement('div');
      this.defaultRestsLayer.className = 'default-rests-layer';

      this.elementsLayer = document.createElement('div');
      this.elementsLayer.className = 'elements-layer';

      this.guidesLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      this.guidesLayer.setAttribute('class', 'guides-layer no-print');
      this.guidesLayer.setAttribute('viewBox', `0 0 ${BandChart.PAGE_WIDTH} ${BandChart.PAGE_HEIGHT}`);

      this.ghostLayer = document.createElement('div');
      this.ghostLayer.className = 'ghost-layer no-print';

      this.marqueeEl = document.createElement('div');
      this.marqueeEl.className = 'marquee-box no-print hidden';

      this.barSelectLayer = document.createElement('div');
      this.barSelectLayer.className = 'bar-select-layer no-print';

      this.playheadEl = document.createElement('div');
      this.playheadEl.className = 'playhead-box no-print hidden';

      this.msCursorEl = document.createElement('div');
      this.msCursorEl.className = 'ms-measure-cursor no-print hidden';

      this.startBarEl = document.createElement('div');
      this.startBarEl.className = 'start-bar-marker no-print hidden';
      this.startBarEl.innerHTML = '<span>▶ 起點</span>';

      this.canvasEl = document.createElement('canvas');
      this.canvasEl.className = 'handwriting-canvas';

      this.sheetEl.appendChild(this.templateLayer);
      this.sheetEl.appendChild(this.defaultRestsLayer);
      this.sheetEl.appendChild(this.headerInputsLayer);
      this.sheetEl.appendChild(this.elementsLayer);
      this.sheetEl.appendChild(this.barSelectLayer);
      this.sheetEl.appendChild(this.msCursorEl);
      this.sheetEl.appendChild(this.startBarEl);
      this.sheetEl.appendChild(this.playheadEl);
      this.sheetEl.appendChild(this.guidesLayer);
      this.sheetEl.appendChild(this.ghostLayer);
      this.sheetEl.appendChild(this.marqueeEl);
      this.sheetEl.appendChild(this.canvasEl);
      this.container.appendChild(this.sheetEl);

      this.keyInput = this.headerInputsLayer.querySelector('.sheet-key-input');
      this.tempoInput = this.headerInputsLayer.querySelector('.sheet-tempo-input');
      this.titleInput = this.headerInputsLayer.querySelector('.sheet-title-input');

      this.handwriting.canvas = this.canvasEl;
      this.handwriting.ctx = this.canvasEl.getContext('2d');
      this.handwriting.setupCanvasResolution();
      this.handwriting.bindEvents();
    }

    bindEvents() {
      this.keyInput.addEventListener('input', (e) => {
        this.store.setSongField('key', e.target.value);
      });
      this.tempoInput.addEventListener('input', (e) => {
        this.store.setSongField('tempo', e.target.value);
      });
      this.titleInput.addEventListener('input', (e) => {
        this.store.setSongField('title', e.target.value);
      });

      this.sheetEl.addEventListener('pointerdown', (e) => this.onSheetPointerDown(e));
      this.sheetEl.addEventListener('pointermove', (e) => this.onSheetPointerMove(e));
      this.sheetEl.addEventListener('pointerleave', () => {
        this.clearGhost();
        if (!this.dragState) this.clearGuides();
      });
      this.sheetEl.addEventListener('dblclick', (e) => this.onSheetDoubleClick(e));
      this.sheetEl.addEventListener('contextmenu', (e) => {
        if (this.toolMode === 'place') {
          e.preventDefault();
          this.setToolMode('select');
          return;
        }
        const elNode = e.target.closest('.chart-element');
        if (elNode) {
          e.preventDefault();
          const id = elNode.dataset.id;
          if (!this.selectedIds.has(id)) {
            this.selectedIds = new Set([id]);
            this.renderElements();
            this.onStateNotify?.();
          }
          const item = this.store.getActivePage().elements.find((x) => x.id === id);
          if (item) {
            this.onContextMenu?.(item, e.clientX, e.clientY);
          }
          return;
        }
        const pt = this.getSheetCoords(e.clientX, e.clientY);
        const barIdx = this.getBarIndexAtCoords(pt.x, pt.y);
        if (barIdx !== null) {
          e.preventDefault();
          if (this.onBarContextMenu) {
            this.onBarContextMenu(barIdx, e.clientX, e.clientY);
          } else {
            this.onOpenBarHub?.(barIdx);
          }
        }
      });

      const stage = this.container.closest('.sheet-stage');
      if (stage) {
        // Prevent browser UI zoom outside the sheet stage on iPad / Safari
        if (!document.body.dataset.uiZoomBlocked) {
          document.body.dataset.uiZoomBlocked = '1';
          ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
            document.addEventListener(
              evt,
              (ev) => {
                if (!ev.target || !ev.target.closest('.sheet-stage')) {
                  ev.preventDefault();
                }
              },
              { passive: false }
            );
          });
        }
        let stageTapTime = 0;
        let stageTapX = 0;
        let stageTapY = 0;
        stage.addEventListener('pointerdown', (e) => {
          if (this.pinchState || (e.pointerType === 'touch' && Date.now() < this.pinchCooldownUntil)) return;
          if (e.pointerType === 'touch' && e.target === stage) {
            const now = Date.now();
            if (now - stageTapTime < 340 && Math.hypot(e.clientX - stageTapX, e.clientY - stageTapY) < 28) {
              stageTapTime = 0;
              e.preventDefault();
              this.toggleDoubleTapZoom(e.clientX, e.clientY);
              return;
            }
            stageTapTime = now;
            stageTapX = e.clientX;
            stageTapY = e.clientY;
          }
          const isBackdrop = e.target === stage || e.target === this.container;
          if (isBackdrop || this.toolMode === 'pan' || e.button === 1) {
            if (e.pointerType === 'touch' && !isBackdrop && this.toolMode !== 'pan') return;
            if (e.button === 0 || e.button === 1 || e.pointerType === 'touch') {
              e.preventDefault();
              this.panState = {
                startX: e.clientX,
                startY: e.clientY,
                scrollLeft: stage.scrollLeft,
                scrollTop: stage.scrollTop,
                stage,
              };
              stage.classList.add('is-panning');
            }
          }
        });

        // Trackpad Pinch-to-Zoom (Ctrl/Cmd + Wheel) & Safari Trackpad/Touch Gestures
        let lastWheelPinchTime = 0;
        stage.addEventListener(
          'wheel',
          (e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            lastWheelPinchTime = Date.now();
            const sensitivity = e.deltaMode === 1 ? 0.05 : 0.0085;
            const factor = Math.exp(-e.deltaY * sensitivity);
            this.setZoomAtPoint(this.zoom * factor, e.clientX, e.clientY);
          },
          { passive: false }
        );

        let safariGestureStartZoom = null;
        stage.addEventListener(
          'gesturestart',
          (e) => {
            e.preventDefault();
            safariGestureStartZoom = this.zoom;
          },
          { passive: false }
        );
        stage.addEventListener(
          'gesturechange',
          (e) => {
            e.preventDefault();
            if (Date.now() - lastWheelPinchTime < 80 || this.pinchState) return;
            if (safariGestureStartZoom === null) safariGestureStartZoom = this.zoom;
            const rect = stage.getBoundingClientRect();
            const cx = typeof e.clientX === 'number' && e.clientX > 0 ? e.clientX : rect.left + stage.clientWidth / 2;
            const cy = typeof e.clientY === 'number' && e.clientY > 0 ? e.clientY : rect.top + stage.clientHeight / 2;
            this.setZoomAtPoint(safariGestureStartZoom * (e.scale || 1), cx, cy);
          },
          { passive: false }
        );
        stage.addEventListener(
          'gestureend',
          (e) => {
            e.preventDefault();
            safariGestureStartZoom = null;
          },
          { passive: false }
        );

        // iPad / Touch 2-Finger Pinch-to-Zoom & 2-Finger Pan
        const getTouchPair = (touches) => {
          const t0 = touches[0];
          const t1 = touches[1];
          return {
            dist: Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)),
            midX: (t0.clientX + t1.clientX) / 2,
            midY: (t0.clientY + t1.clientY) / 2,
          };
        };

        const cancelSingleFingerInteractions = () => {
          clearTimeout(this.touchLongPressTimer);
          this.touchLongPressTimer = null;
          this.touchStartPt = null;
          this.dragState = null;
          this.marqueeState = null;
          this.marqueeEl?.classList.add('hidden');
          this.panState = null;
          stage.classList.remove('is-panning');
          this.handwriting?.cancelActiveStroke?.();
        };

        stage.addEventListener(
          'touchstart',
          (e) => {
            if (e.touches && e.touches.length === 2) {
              e.preventDefault();
              cancelSingleFingerInteractions();
              const pair = getTouchPair(e.touches);
              this.pinchState = {
                startDist: pair.dist,
                startZoom: this.zoom,
                lastMidX: pair.midX,
                lastMidY: pair.midY,
              };
            }
          },
          { passive: false }
        );

        stage.addEventListener(
          'touchmove',
          (e) => {
            if (e.touches && e.touches.length === 2) {
              e.preventDefault();
              const pair = getTouchPair(e.touches);
              if (!this.pinchState) {
                cancelSingleFingerInteractions();
                this.pinchState = {
                  startDist: pair.dist,
                  startZoom: this.zoom,
                  lastMidX: pair.midX,
                  lastMidY: pair.midY,
                };
                return;
              }
              stage.scrollLeft += this.pinchState.lastMidX - pair.midX;
              stage.scrollTop += this.pinchState.lastMidY - pair.midY;
              this.pinchState.lastMidX = pair.midX;
              this.pinchState.lastMidY = pair.midY;

              const nextZoom = this.pinchState.startZoom * (pair.dist / this.pinchState.startDist);
              this.setZoomAtPoint(nextZoom, pair.midX, pair.midY);
            }
          },
          { passive: false }
        );

        const endPinch = (e) => {
          if (this.pinchState && (!e.touches || e.touches.length < 2)) {
            this.pinchState = null;
            this.pinchCooldownUntil = Date.now() + 260;
          }
        };
        stage.addEventListener('touchend', endPinch, { passive: true });
        stage.addEventListener('touchcancel', endPinch, { passive: true });
      }

      window.addEventListener('pointermove', (e) => this.onWindowPointerMove(e));
      window.addEventListener('pointerup', (e) => this.onWindowPointerUp(e));
    }

    getBarIndexAtCoords(x, y) {
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      return BandChart.findBarIndexForCoords(layout, x, y, 0);
    }

    setSelectedBarRange(a, b = a) {
      if (a === null || a === undefined) {
        this.selectedBarRange = null;
        this.activeBarIndex = null;
      } else {
        const s = Math.max(0, Math.min(53, Math.min(a, b)));
        const e = Math.max(0, Math.min(53, Math.max(a, b)));
        this.selectedBarRange = { start: s, end: e };
        this.activeBarIndex = s;
        if (this.selectedIds.size > 0) {
          this.selectedIds.clear();
          this.updateSelectionClasses();
        }
      }
      this.renderBarSelection();
      this.onStateNotify?.();
    }

    renderBarSelection() {
      if (!this.barSelectLayer) return;
      if (!this.selectedBarRange) {
        this.barSelectLayer.innerHTML = '';
        return;
      }
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const { start, end } = this.selectedBarRange;
      let html = '';
      for (let i = start; i <= end; i++) {
        const b = layout.bars[i];
        if (!b) continue;
        html += `<div class="bar-selected-box" style="left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px"></div>`;
      }
      this.barSelectLayer.innerHTML = html;
    }

    setStartBarIndex(barIdx, fromUser = false) {
      const idx = Math.max(0, Math.min(53, Number(barIdx) || 0));
      this.startBarIndex = idx;
      if (fromUser) {
        this.explicitStartSelected = true;
        this.barAnchorIndex = idx;
      }
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const bObj = layout.bars[idx];
      if (bObj) {
        this.startBarEl.style.left = `${bObj.left}px`;
        this.startBarEl.style.top = `${bObj.top}px`;
        this.startBarEl.style.width = `${bObj.width}px`;
        this.startBarEl.style.height = `${bObj.height}px`;
      }
      if (BandChart.IS_IPAD) {
        this.startBarEl.classList.add('hidden');
        this.onStartBarChange?.(idx);
        return;
      }
      this.startBarEl.classList.toggle('hidden', idx === 0 && !this.explicitStartSelected);
      this.onStartBarChange?.(idx);
    }

    setPlayheadBar(barObj) {
      if (!barObj) {
        this.playheadEl.classList.add('hidden');
        return;
      }
      this.playheadEl.style.left = `${barObj.left}px`;
      this.playheadEl.style.top = `${barObj.top}px`;
      this.playheadEl.style.width = `${barObj.width || BandChart.GRID.barWidth}px`;
      this.playheadEl.style.height = `${barObj.height || BandChart.GRID.rowHeight}px`;
      this.playheadEl.classList.remove('hidden');
    }

    updateMuseScoreCursor(barIdx, step16 = 0, span16 = 4, active = false) {
      if (!this.msCursorEl) return;
      if (!active || barIdx === null || barIdx === undefined) {
        this.msCursorEl.classList.add('hidden');
        return;
      }
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const barObj = layout.bars[Math.max(0, Math.min(layout.bars.length - 1, barIdx))];
      if (!barObj) {
        this.msCursorEl.classList.add('hidden');
        return;
      }
      const clampedStep = Math.max(0, Math.min(15, Number(step16) || 0));
      const stepW = barObj.width / 16;
      const clampedSpan = Math.max(1, Math.min(16 - clampedStep, Number(span16) || 4));
      this.msCursorEl.style.left = `${Math.round((barObj.left + clampedStep * stepW) * 10) / 10}px`;
      this.msCursorEl.style.top = `${barObj.top}px`;
      this.msCursorEl.style.width = `${Math.max(8, Math.round(clampedSpan * stepW * 10) / 10)}px`;
      this.msCursorEl.style.height = `${barObj.height}px`;
      this.msCursorEl.classList.remove('hidden');
    }

    setZoom(zoom) {
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      this.zoom = Math.max(0.4, Math.min(2.4, Math.round(zoom * 1000) / 1000));
      this.sheetEl.style.transform = `scale(${this.zoom})`;
      this.sheetEl.style.transformOrigin = 'top left';
      this.container.style.width = `${Math.round(layout.pageWidth * this.zoom)}px`;
      this.container.style.height = `${Math.round(layout.pageHeight * this.zoom)}px`;
      this.onZoomChange?.(this.zoom);
    }

    setZoomAtPoint(nextZoom, clientX, clientY) {
      const stage = this.container.closest('.sheet-stage');
      if (!stage) {
        this.setZoom(nextZoom);
        return;
      }
      const prevZoom = this.zoom || 1;
      const rectBefore = this.sheetEl.getBoundingClientRect();
      const sheetX = (clientX - rectBefore.left) / prevZoom;
      const sheetY = (clientY - rectBefore.top) / prevZoom;

      this.setZoom(nextZoom);

      const rectAfter = this.sheetEl.getBoundingClientRect();
      stage.scrollLeft += rectAfter.left + sheetX * this.zoom - clientX;
      stage.scrollTop += rectAfter.top + sheetY * this.zoom - clientY;
    }

    toggleDoubleTapZoom(clientX, clientY) {
      const stage = this.container.closest('.sheet-stage');
      if (!stage) return;
      const pageW = (this.layout && this.layout.pageWidth) || BandChart.PAGE_WIDTH;
      const availW = Math.max(300, stage.clientWidth - (BandChart.IS_IPAD ? 28 : 48));
      const fitZoom = Math.max(0.5, Math.min(1.1, Math.floor((availW / pageW) * 20) / 20));
      if (this.zoom < fitZoom + 0.18) {
        const targetZoom = Math.min(2.2, Math.max(1.5, Math.round(fitZoom * 1.65 * 20) / 20));
        this.setZoomAtPoint(targetZoom, clientX, clientY);
      } else {
        this.setZoomAtPoint(fitZoom, clientX, clientY);
        requestAnimationFrame(() => {
          stage.scrollLeft = Math.max(0, (stage.scrollWidth - stage.clientWidth) / 2);
        });
      }
    }

    getChordGridSubdiv() {
      return this.store?.state?.settings?.chordGridSubdiv === 16 ? 16 : 8;
    }

    setToolMode(mode, placingTemplate = null) {
      this.toolMode = mode;
      this.placingTemplate = mode === 'place' ? placingTemplate : null;
      this.clearGhost();
      this.clearGuides();

      if (mode === 'pen' || mode === 'highlighter' || mode === 'eraser') {
        this.selectedIds.clear();
        this.handwriting.setMode(mode);
        this.sheetEl.dataset.mode = mode;
      } else {
        this.handwriting.setMode('off');
        this.sheetEl.dataset.mode = mode;
      }

      if (mode !== 'select') {
        this.closeInlineEditor(true);
      }

      this.renderElements();
      this.onStateNotify?.();
    }

    getSheetCoords(clientX, clientY) {
      const rect = this.sheetEl.getBoundingClientRect();
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const scaleX = layout.pageWidth / rect.width;
      const scaleY = layout.pageHeight / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    }

    renderGuides(guides) {
      if (!guides || guides.length === 0) {
        this.guidesLayer.innerHTML = '';
        return;
      }
      this.guidesLayer.innerHTML = guides
        .map((g) => {
          const stroke = g.kind === 'peer' ? '#f43f5e' : '#0ea5e9';
          const dash = g.kind === 'peer' ? '4 3' : '3 3';
          if (g.axis === 'x') {
            return `<line x1="${g.pos}" y1="${g.min}" x2="${g.pos}" y2="${g.max}" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="${dash}"/>`;
          }
          return `<line x1="${g.min}" y1="${g.pos}" x2="${g.max}" y2="${g.pos}" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="${dash}"/>`;
        })
        .join('');
    }

    clearGuides() {
      this.guidesLayer.innerHTML = '';
    }

    computePlacementCoords(rawX, rawY, tpl, bypassSnap) {
      if (bypassSnap) return { x: rawX, y: rawY };
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const snapType = tpl.type;
      if (snapType === 'repeat' && (tpl.signId === 'segno' || tpl.signId === 'coda' || tpl.signId === 'ds' || tpl.signId === 'dc' || tpl.signId === 'fine' || tpl.signId === 'to-coda')) {
        const barIdx = BandChart.findNearestBarIndexForCoords(layout, rawX, rawY);
        const rowTop = layout.bars[barIdx].top;
        return { x: rawX, y: rowTop - 26 };
      }
      return snapPointForType(rawX, rawY, snapType, this.store.getActivePage().elements, layout);
    }

    onSheetPointerMove(e) {
      if (this.toolMode === 'text') {
        const pt = this.getSheetCoords(e.clientX, e.clientY);
        const slot = this.getTopChordSlotAtCoords(pt.x, pt.y, true);
        if (slot) {
          const slotW = slot.barObj.width / slot.subdiv;
          const slotX = slot.barObj.left + slot.slot * slotW;
          const lblList =
            slot.subdiv === 16
              ? ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a']
              : ['1', '&', '2', '&', '3', '&', '4', '&'];
          this.ghostLayer.innerHTML = `<div class="chord-slot-hover-guide" style="left:${slotX}px;top:${slot.barObj.top}px;width:${slotW}px;height:${slot.barObj.height}px"><span>${lblList[slot.slot]}</span></div>`;
        } else {
          this.clearGhost();
        }
        return;
      }
      if (this.toolMode !== 'place' || !this.placingTemplate) {
        this.clearGhost();
        return;
      }
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const pt = this.getSheetCoords(e.clientX, e.clientY);
      const pos = this.computePlacementCoords(pt.x, pt.y, this.placingTemplate, e.shiftKey);
      const align = computeAlignment(pos.x, pos.y, this.store.getActivePage().elements, null, e.shiftKey, this.placingTemplate.type, layout);
      this.renderGhost(this.placingTemplate, align.x, align.y);
      this.renderGuides(align.guides);
    }

    getElementExtraStyle(el) {
      if (el.type === 'sixteenth') {
        const scale = el.scale || 1;
        return `margin-top:${(-8 * scale).toFixed(2)}px;`;
      }
      return '';
    }

    renderGhost(tpl, x, y) {
      const fakeEl = { id: 'ghost', ...tpl, x, y };
      this.ghostLayer.innerHTML = `<div class="chart-element is-ghost ${this.getAnchorClass(fakeEl)}" style="left:${x}px;top:${y}px;${this.getElementExtraStyle(fakeEl)}">${buildElementInnerHTML(fakeEl, this.store.state.settings)}</div>`;
    }

    clearGhost() {
      this.ghostLayer.innerHTML = '';
    }

    getAnchorClass(el) {
      if (el.type === 'chord') return 'anchor-left-center';
      if (el.type === 'sixteenth') return 'anchor-rhythm';
      if (el.type === 'rest' || el.type === 'jianpu' || el.type === 'timesig' || el.type === 'accidental' || el.type === 'dot') {
        return 'anchor-center';
      }
      if (el.type === 'repeat') {
        if (el.signId === 'segno' || el.signId === 'coda' || el.signId === 'ds' || el.signId === 'dc' || el.signId === 'fine' || el.signId === 'to-coda') {
          return 'anchor-center-top';
        }
        return 'anchor-barline';
      }
      if (el.type === 'modulation') return 'anchor-center-top';
      return 'anchor-topleft';
    }

    onSheetPointerDown(e) {
      if (this.pinchState || (e.pointerType === 'touch' && Date.now() < this.pinchCooldownUntil)) return;
      // Ignore header inputs
      if (e.target.closest('.header-inputs-layer') || e.target.closest('.inline-chord-editor')) return;

      // Ensure active form inputs outside sheet blur so Delete/Backspace acts on selected sheet elements
      const activeEl = document.activeElement;
      if (activeEl && activeEl !== this.sheetEl && !activeEl.closest('.sheet-page')) {
        activeEl.blur();
      }
      this.sheetEl.focus({ preventScroll: true });

      if (this.toolMode === 'pan' || this.spacePanning || e.button === 1) {
        return; // handled by stage pan listener
      }

      if (this.toolMode === 'pen' || this.toolMode === 'highlighter' || this.toolMode === 'eraser') {
        if (e.pointerType === 'touch' && this.handwriting?.pencilOnly) {
          this.touchStartPt = { x: e.clientX, y: e.clientY, sheetPt: this.getSheetCoords(e.clientX, e.clientY), target: e.target };
        }
        return;
      }

      const pt = this.getSheetCoords(e.clientX, e.clientY);
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);

      if (this.barPasteArmed) {
        const targetBar = this.getBarIndexAtCoords(pt.x, pt.y);
        if (targetBar !== null) {
          e.preventDefault();
          this.onPasteToBar?.(targetBar);
          return;
        }
      }

      if (this.toolMode === 'note-input') {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        const barIdx = this.getBarIndexAtCoords(pt.x, pt.y);
        if (barIdx !== null) {
          const barObj = layout.bars[barIdx];
          const rawStep = Math.floor(((pt.x - barObj.left) / (barObj.width || 119)) * 16);
          const step16 = Math.max(0, Math.min(15, rawStep));
          this.activeBarIndex = barIdx;
          this.setStartBarIndex(barIdx, true);
          this.onNoteInputClick?.(barIdx, step16, pt, e);
        }
        return;
      }

      if (this.toolMode === 'bar-select') {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        const barIdx = this.getBarIndexAtCoords(pt.x, pt.y);
        if (barIdx !== null) {
          if (e.shiftKey) {
            const anchor =
              this.barAnchorIndex !== null
                ? this.barAnchorIndex
                : this.selectedBarRange
                ? this.selectedBarRange.start
                : this.startBarIndex || 0;
            this.barAnchorIndex = anchor;
            this.setSelectedBarRange(anchor, barIdx);
          } else {
            this.barAnchorIndex = barIdx;
            this.barDragAnchor = barIdx;
            this.setSelectedBarRange(barIdx, barIdx);
          }
        }
        return;
      }

      // Touch long-press detection (opens bar hub or element menu on iPad)
      if (e.pointerType === 'touch' && this.toolMode === 'select') {
        clearTimeout(this.touchLongPressTimer);
        this.touchStartPt = { x: e.clientX, y: e.clientY, sheetPt: pt, target: e.target };
        this.touchLongPressTimer = setTimeout(() => {
          this.touchLongPressTimer = null;
          const elNode = e.target.closest('.chart-element');
          if (elNode) {
            const id = elNode.dataset.id;
            const item = this.store.getActivePage().elements.find((x) => x.id === id);
            if (item) this.onContextMenu?.(item, e.clientX, e.clientY);
            return;
          }
          const barIdx = this.getBarIndexAtCoords(pt.x, pt.y);
          if (barIdx !== null) {
            if (this.onBarContextMenu) {
              this.onBarContextMenu(barIdx, e.clientX, e.clientY);
            } else {
              this.onOpenBarHub?.(barIdx);
            }
          }
        }, 480);
      }

      if (this.toolMode === 'place' && this.placingTemplate) {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        if (this.placingTemplate.type === 'accidental' && BandChart.ChordInput?.applyAccidentalToChord) {
          const chords = this.store.getActivePage().elements.filter((el) => el.type === 'chord');
          let targetChord = null;
          let bestDist = Infinity;
          for (const c of chords) {
            if (pt.x >= c.x - 18 && pt.x <= c.x + 76 && Math.abs(pt.y - c.y) <= 28) {
              const dist = Math.hypot(pt.x - (c.x + 12), pt.y - c.y);
              if (dist < bestDist) {
                bestDist = dist;
                targetChord = c;
              }
            }
          }
          if (targetChord) {
            const nextText = BandChart.ChordInput.applyAccidentalToChord(
              targetChord.text,
              this.placingTemplate.accId || 'sharp'
            );
            this.selectedId = targetChord.id;
            if (nextText !== targetChord.text) {
              this.store.updateElement(targetChord.id, { text: nextText });
            } else {
              this.updateSelectionClasses();
            }
            this.onAccidentalApplied?.(targetChord.text, nextText);
            return;
          }
        }
        const pos = this.computePlacementCoords(pt.x, pt.y, this.placingTemplate, e.shiftKey);
        const align = computeAlignment(pos.x, pos.y, this.store.getActivePage().elements, null, e.shiftKey, this.placingTemplate.type, layout);
        let finalX = align.x;
        let finalY = align.y;
        const nonOverlapTypes = ['instrument', 'section', 'modulation', 'expression', 'tempo-feel'];
        if (!e.shiftKey && nonOverlapTypes.includes(this.placingTemplate.type)) {
          const text =
            this.placingTemplate.type === 'modulation' ? this.placingTemplate.keyText : this.placingTemplate.text;
          const nonOverlap = resolveNonOverlappingMarkerPos(
            finalX,
            finalY,
            text,
            this.store.getActivePage().elements,
            null,
            this.placingTemplate.type,
            layout
          );
          finalX = nonOverlap.x;
          finalY = nonOverlap.y;
        }
        const created = this.store.addElement({
          ...this.placingTemplate,
          x: Math.round(finalX * 10) / 10,
          y: Math.round(finalY * 10) / 10,
        });
        this.selectedIds = new Set([created.id]);
        this.clearGuides();
        this.onStateNotify?.();
        return;
      }

      if (this.toolMode === 'text') {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        const topSlot = this.getTopChordSlotAtCoords(pt.x, pt.y, true);
        if (topSlot) {
          this.openTopChordSlotEditor(topSlot.barIdx, topSlot.slot, topSlot.subdiv);
        } else {
          const snapped = e.shiftKey ? pt : snapPointForType(pt.x, pt.y, 'chord', null, layout);
          this.openInlineChordEditor(snapped.x, snapped.y);
        }
        return;
      }

      // Select mode
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const voltaResizeNode = e.target.closest('.el-volta-resize');
      if (voltaResizeNode) {
        e.preventDefault();
        const id = voltaResizeNode.dataset.resizeId || voltaResizeNode.closest('.chart-element')?.dataset.id;
        const page = this.store.getActivePage();
        const item = page.elements.find((x) => x.id === id);
        if (item && item.type === 'volta') {
          const barIdx = BandChart.findNearestBarIndexForCoords(layout, item.x, item.y);
          const barW = (layout.bars[barIdx] && layout.bars[barIdx].width) || BandChart.GRID.barWidth;
          this.selectedIds = new Set([id]);
          this.voltaResizeState = {
            id,
            startX: pt.x,
            origSpanBars: Math.max(0.5, Math.min(6, Number(item.spanBars) || 1)),
            barW,
            snapshotPushed: false,
          };
          this.updateSelectionClasses();
          this.onStateNotify?.();
          return;
        }
      }
      const elNode = e.target.closest('.chart-element');
      if (elNode) {
        e.preventDefault();
        const id = elNode.dataset.id;
        this.activeBarIndex = null;
        if (this.selectedBarRange) {
          this.selectedBarRange = null;
          this.renderBarSelection();
        }

        if (e.shiftKey) {
          if (this.selectedIds.has(id)) {
            this.selectedIds.delete(id);
          } else {
            this.selectedIds.add(id);
          }
          this.updateSelectionClasses();
          this.onStateNotify?.();
          return;
        }

        if (!this.selectedIds.has(id)) {
          this.selectedIds = new Set([id]);
        }

        const page = this.store.getActivePage();
        const origPositions = new Map();
        for (const selId of this.selectedIds) {
          const item = page.elements.find((x) => x.id === selId);
          if (item) origPositions.set(selId, { x: item.x, y: item.y });
        }

        if (origPositions.has(id)) {
          this.dragState = {
            primaryId: id,
            startMouse: pt,
            origPositions,
            moved: false,
            snapshotPushed: false,
          };
        }
        this.updateSelectionClasses();
        this.onStateNotify?.();
      } else {
        // On touch devices, 1-finger drag on empty space naturally pans the viewport
        if (e.pointerType === 'touch') {
          if (this.selectedIds.size > 0) {
            this.selectedIds.clear();
            this.updateSelectionClasses();
            this.onStateNotify?.();
          }
          return;
        }
        // Start marquee box selection on empty area (mouse/pen)
        e.preventDefault();
        const baseSelection = e.shiftKey ? new Set(this.selectedIds) : new Set();
        if (!e.shiftKey && this.selectedIds.size > 0) {
          this.selectedIds.clear();
          this.updateSelectionClasses();
          this.onStateNotify?.();
        }
        this.marqueeState = {
          startX: pt.x,
          startY: pt.y,
          curX: pt.x,
          curY: pt.y,
          baseSelection,
          active: false,
        };
      }
    }

    onWindowPointerMove(e) {
      if (this.touchLongPressTimer && this.touchStartPt) {
        if (Math.hypot(e.clientX - this.touchStartPt.x, e.clientY - this.touchStartPt.y) > 10) {
          clearTimeout(this.touchLongPressTimer);
          this.touchLongPressTimer = null;
        }
      }

      if (this.panState) {
        const dx = e.clientX - this.panState.startX;
        const dy = e.clientY - this.panState.startY;
        this.panState.stage.scrollLeft = this.panState.scrollLeft - dx;
        this.panState.stage.scrollTop = this.panState.scrollTop - dy;
        return;
      }

      if (this.barDragAnchor !== null) {
        const pt = this.getSheetCoords(e.clientX, e.clientY);
        const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
        const curBar = BandChart.findNearestBarIndexForCoords(layout, pt.x, pt.y);
        if (curBar !== null) {
          this.setSelectedBarRange(this.barDragAnchor, curBar);
        }
        return;
      }

      if (this.marqueeState) {
        const pt = this.getSheetCoords(e.clientX, e.clientY);
        const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
        const cx = Math.max(0, Math.min(layout.pageWidth, pt.x));
        const cy = Math.max(0, Math.min(layout.pageHeight, pt.y));
        this.marqueeState.curX = cx;
        this.marqueeState.curY = cy;

        const dx = cx - this.marqueeState.startX;
        const dy = cy - this.marqueeState.startY;
        if (!this.marqueeState.active && Math.hypot(dx, dy) >= 4) {
          this.marqueeState.active = true;
          this.marqueeEl.classList.remove('hidden');
        }

        if (this.marqueeState.active) {
          const left = Math.min(this.marqueeState.startX, cx);
          const top = Math.min(this.marqueeState.startY, cy);
          const width = Math.abs(dx);
          const height = Math.abs(dy);
          this.marqueeEl.style.left = `${left}px`;
          this.marqueeEl.style.top = `${top}px`;
          this.marqueeEl.style.width = `${width}px`;
          this.marqueeEl.style.height = `${height}px`;

          this.updateMarqueeSelection(left, top, left + width, top + height);
        }
        return;
      }

      if (this.voltaResizeState) {
        const pt = this.getSheetCoords(e.clientX, e.clientY);
        const dx = pt.x - this.voltaResizeState.startX;
        const deltaBars = dx / (this.voltaResizeState.barW || BandChart.GRID.barWidth);
        const nextSpan = Math.max(
          0.5,
          Math.min(6, Math.round((this.voltaResizeState.origSpanBars + deltaBars) * 2) / 2)
        );
        if (!this.voltaResizeState.snapshotPushed) {
          this.store.pushHistory();
          this.voltaResizeState.snapshotPushed = true;
        }
        this.store.updateElement(this.voltaResizeState.id, { spanBars: nextSpan }, false);
        return;
      }

      if (!this.dragState) return;
      const pt = this.getSheetCoords(e.clientX, e.clientY);
      const rawDx = pt.x - this.dragState.startMouse.x;
      const rawDy = pt.y - this.dragState.startMouse.y;
      if (!this.dragState.moved && Math.hypot(rawDx, rawDy) < 3) return;

      if (!this.dragState.snapshotPushed) {
        this.store.pushHistory();
        this.dragState.snapshotPushed = true;
      }
      this.dragState.moved = true;

      const page = this.store.getActivePage();
      const primaryOrig = this.dragState.origPositions.get(this.dragState.primaryId);
      const primaryItem = page.elements.find((x) => x.id === this.dragState.primaryId);
      if (!primaryOrig || !primaryItem) return;

      let candX = primaryOrig.x + rawDx;
      let candY = primaryOrig.y + rawDy;

      if (
        !e.shiftKey &&
        this.dragState.origPositions.size === 1 &&
        primaryItem.type === 'repeat' &&
        !(
          primaryItem.signId === 'segno' ||
          primaryItem.signId === 'coda' ||
          primaryItem.signId === 'ds' ||
          primaryItem.signId === 'dc' ||
          primaryItem.signId === 'fine' ||
          primaryItem.signId === 'to-coda'
        )
      ) {
        const snapped = snapPointForType(candX, candY, 'repeat');
        candX = snapped.x;
        candY = snapped.y;
        this.renderGuides([
          { axis: 'x', pos: candX, kind: 'grid', min: 16, max: BandChart.PAGE_HEIGHT - 16 },
          { axis: 'y', pos: candY, kind: 'grid', min: BandChart.GRID.left - 10, max: BandChart.GRID.right + 10 },
        ]);
      } else {
        const align = computeAlignment(candX, candY, page.elements, this.selectedIds, e.shiftKey, primaryItem.type, this.layout);
        candX = align.x;
        candY = align.y;
        this.renderGuides(align.guides);
      }

      const deltaX = candX - primaryOrig.x;
      const deltaY = candY - primaryOrig.y;
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);

      for (const [selId, orig] of this.dragState.origPositions.entries()) {
        const item = page.elements.find((x) => x.id === selId);
        if (!item) continue;
        item.x = Math.max(8, Math.min(layout.pageWidth - 8, Math.round((orig.x + deltaX) * 10) / 10));
        item.y = Math.max(8, Math.min(layout.pageHeight - 8, Math.round((orig.y + deltaY) * 10) / 10));
        const node = this.elementsLayer.querySelector(`[data-id="${item.id}"]`);
        if (node) {
          node.style.left = `${item.x}px`;
          node.style.top = `${item.y}px`;
        }
      }
    }

    updateMarqueeSelection(x1, y1, x2, y2) {
      const sheetRect = this.sheetEl.getBoundingClientRect();
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const scaleX = layout.pageWidth / sheetRect.width;
      const scaleY = layout.pageHeight / sheetRect.height;

      const nextSet = new Set(this.marqueeState.baseSelection);
      const nodes = this.elementsLayer.querySelectorAll('.chart-element');
      nodes.forEach((node) => {
        const r = node.getBoundingClientRect();
        const elLeft = (r.left - sheetRect.left) * scaleX;
        const elRight = (r.right - sheetRect.left) * scaleX;
        const elTop = (r.top - sheetRect.top) * scaleY;
        const elBottom = (r.bottom - sheetRect.top) * scaleY;
        const intersects = !(elRight < x1 || elLeft > x2 || elBottom < y1 || elTop > y2);
        const id = node.dataset.id;
        if (intersects) {
          nextSet.add(id);
        } else if (!this.marqueeState.baseSelection.has(id)) {
          nextSet.delete(id);
        }
      });

      this.selectedIds = nextSet;
      nodes.forEach((node) => {
        node.classList.toggle('is-selected', this.selectedIds.has(node.dataset.id));
      });
    }

    onWindowPointerUp(e) {
      if (this.touchLongPressTimer) {
        clearTimeout(this.touchLongPressTimer);
        this.touchLongPressTimer = null;
      }

      const isTouchSelectOrPencilLock =
        e &&
        e.pointerType === 'touch' &&
        this.touchStartPt &&
        !this.dragState?.moved &&
        (this.toolMode === 'select' || (['pen', 'highlighter', 'eraser'].includes(this.toolMode) && this.handwriting?.pencilOnly));

      if (isTouchSelectOrPencilLock) {
        const dist = Math.hypot(e.clientX - this.touchStartPt.x, e.clientY - this.touchStartPt.y);
        if (dist < 10) {
          const now = Date.now();
          const prev = this.lastTouchTap;
          if (now - prev.time < 340 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 28) {
            this.lastTouchTap = { time: 0, x: 0, y: 0 };
            const hitEl = this.touchStartPt.target.closest('.chart-element');
            if (this.toolMode === 'select' && hitEl) {
              this.onSheetDoubleClick({
                clientX: e.clientX,
                clientY: e.clientY,
                target: this.touchStartPt.target,
              });
            } else {
              // Double-tap on empty sheet / measure zooms the sheet page cleanly!
              this.toggleDoubleTapZoom(e.clientX, e.clientY);
            }
          } else {
            this.lastTouchTap = { time: now, x: e.clientX, y: e.clientY };
            if (this.toolMode === 'select' && !this.touchStartPt.target.closest('.chart-element')) {
              const barIdx = this.getBarIndexAtCoords(this.touchStartPt.sheetPt.x, this.touchStartPt.sheetPt.y);
              if (barIdx !== null) {
                this.selectedBarRange = null;
                this.activeBarIndex = barIdx;
                this.renderBarSelection();
                this.setStartBarIndex(barIdx, true);
                this.onBarTap?.(barIdx);
                this.onStateNotify?.();
              }
            }
          }
        }
        this.touchStartPt = null;
      }

      if (this.barDragAnchor !== null) {
        this.barDragAnchor = null;
        this.onStateNotify?.();
      }

      if (this.voltaResizeState) {
        this.voltaResizeState = null;
        this.onStateNotify?.();
      }

      if (this.panState) {
        this.panState.stage.classList.remove('is-panning');
        this.panState = null;
      }

      if (this.marqueeState) {
        const wasActive = this.marqueeState.active;
        const startX = this.marqueeState.startX;
        const startY = this.marqueeState.startY;
        this.marqueeState = null;
        this.marqueeEl.classList.add('hidden');
        if (wasActive) {
          this.onStateNotify?.();
        } else {
          // Simple click on empty measure cell selects playback start bar (or Shift+click bar range)
          const barIdx = this.getBarIndexAtCoords(startX, startY);
          if (barIdx !== null) {
            if (e && e.shiftKey) {
              const anchor =
                this.barAnchorIndex !== null
                  ? this.barAnchorIndex
                  : this.selectedBarRange
                  ? this.selectedBarRange.start
                  : this.startBarIndex || 0;
              this.barAnchorIndex = anchor;
              this.setSelectedBarRange(anchor, barIdx);
            } else {
              this.selectedBarRange = null;
              this.activeBarIndex = barIdx;
              this.renderBarSelection();
              this.setStartBarIndex(barIdx, true);
              this.onBarTap?.(barIdx);
              this.onStateNotify?.();
            }
          }
        }
      }

      if (!this.dragState) return;
      const wasMoved = this.dragState.moved;
      this.dragState = null;
      this.clearGuides();
      if (wasMoved) {
        this.store.notify('drag');
      }
    }

    getTopChordSlotAtCoords(x, y, allowFullBarHeight = false) {
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const subdiv = this.getChordGridSubdiv();
      for (const rowObj of layout.rows) {
        const minY = rowObj.top - 4;
        const maxY = allowFullBarHeight ? rowObj.top + rowObj.height + 2 : rowObj.top + 22;
        if (y >= minY && y <= maxY) {
          for (const barObj of rowObj.bars) {
            if (x >= barObj.left - 2 && x <= barObj.right + 2) {
              const slot = Math.max(0, Math.min(subdiv - 1, Math.floor(((x - barObj.left) / barObj.width) * subdiv)));
              const slot8 = subdiv === 16 ? Math.floor(slot / 2) : slot;
              return {
                barIdx: barObj.index,
                slot,
                slot8,
                subdiv,
                barObj,
                x: Math.round((barObj.left + 2 + slot * (barObj.width / subdiv)) * 10) / 10,
                y: Math.round((rowObj.top + 12) * 10) / 10,
              };
            }
          }
        }
      }
      return null;
    }

    openTopChordSlotEditor(barIdx, slotIdx, subdivInput = null) {
      this.closeInlineEditor(true);
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const barObj = layout.bars[Math.max(0, Math.min(layout.bars.length - 1, barIdx))];
      if (!barObj) return;
      const subdiv = subdivInput === 16 ? 16 : subdivInput === 8 ? 8 : this.getChordGridSubdiv();
      const clampedSlot = Math.max(0, Math.min(subdiv - 1, Number(slotIdx) || 0));
      const slotW = barObj.width / subdiv;
      const x = Math.round((barObj.left + 2 + clampedSlot * slotW) * 10) / 10;
      const y = Math.round((barObj.top + 12) * 10) / 10;

      // Match any existing chord inside this 8th or 16th syncopation slot
      const existing = this.store.getActivePage().elements.find((el) => {
        if (el.type !== 'chord') return false;
        if (BandChart.findNearestBarIndexForCoords(layout, el.x, el.y) !== barObj.index) return false;
        const s = Math.max(0, Math.min(subdiv - 1, Math.floor(((el.x - barObj.left) / barObj.width) * subdiv)));
        return s === clampedSlot;
      });

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'inline-chord-editor is-left-aligned is-eighth-slot';
      const labels16 = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
      input.placeholder =
        subdiv === 16
          ? labels16[clampedSlot]
          : clampedSlot % 2 === 0
          ? `${clampedSlot / 2 + 1}`
          : '&';
      input.value = existing ? existing.text || '' : '';
      input.style.left = `${x}px`;
      input.style.top = `${y}px`;
      input.style.width = `${Math.max(28, Math.round(slotW + 10))}px`;
      this.elementsLayer.appendChild(input);
      input.focus();
      input.select();

      let finished = false;
      const cleanup = () => {
        BandChart.ChordUI?.closeActiveChordMenu?.();
        if (input.parentNode) input.remove();
      };

      const commit = (advanceSlot = false) => {
        if (finished) return;
        const raw = input.value.trim();
        if (raw && BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(raw)) {
          this.onInvalidChord?.(raw);
          finished = true;
          this.inlineEditor = null;
          cleanup();
          return;
        }
        const val = BandChart.ChordInput ? BandChart.ChordInput.normalizeChordText(raw) : raw;
        finished = true;
        this.inlineEditor = null;
        cleanup();
        if (existing) {
          if (val && val !== existing.text) {
            this.store.updateElement(existing.id, { text: val });
          } else if (!val) {
            this.store.deleteElement(existing.id);
          }
        } else if (val) {
          const created = this.store.addElement({
            type: 'chord',
            text: val,
            x,
            y,
            fontSize: 17,
            color: '#111827',
            bold: true,
          });
          this.selectedId = created.id;
          this.onStateNotify?.();
        }
        if (advanceSlot) {
          let nextBar = barIdx;
          let nextSlot = clampedSlot + 1;
          if (nextSlot >= subdiv) {
            nextSlot = 0;
            nextBar++;
          }
          if (nextBar < layout.bars.length) {
            this.openTopChordSlotEditor(nextBar, nextSlot, subdiv);
          }
        }
      };

      BandChart.ChordUI?.attachChordAutocomplete(input, {
        getKey: () => this.store.state.song.key,
        getNotation: () => this.getChordNotation?.() || 'arabic',
        onSelect: () => commit(false),
        onInvalid: (bad) => this.onInvalidChord?.(bad),
      });

      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          commit(false);
        } else if (ev.key === 'Tab') {
          ev.preventDefault();
          commit(true);
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          if (finished) return;
          finished = true;
          this.inlineEditor = null;
          cleanup();
        }
      });

      input.addEventListener('blur', () => {
        if (!finished && this.inlineEditor && this.inlineEditor.input === input) {
          commit(false);
        }
      });

      this.inlineEditor = { input, onCommit: () => {}, cleanup };
    }

    onSheetDoubleClick(e) {
      if (this.toolMode !== 'select') return;
      if (e.target.closest('.header-inputs-layer')) return;

      const elNode = e.target.closest('.chart-element');
      if (elNode) {
        const id = elNode.dataset.id;
        const item = this.store.getActivePage().elements.find((x) => x.id === id);
        if (!item) return;
        if (item.type === 'instrument') {
          this.onRequestEditInstrument?.(item);
        } else if (['chord', 'jianpu', 'section', 'volta', 'modulation', 'expression'].includes(item.type)) {
          this.openInlineEditExisting(item);
        } else if (item.type === 'sixteenth' && item.patternId !== '0') {
          this.onRequestEditScales?.(item);
        }
        return;
      }

      const pt = this.getSheetCoords(e.clientX, e.clientY);
      // Double-click along top chord strip (8th/16th beat slots) -> quick inline chord input
      const chordSlot = this.getTopChordSlotAtCoords(pt.x, pt.y);
      if (chordSlot) {
        this.openTopChordSlotEditor(chordSlot.barIdx, chordSlot.slot, chordSlot.subdiv);
        return;
      }

      if (BandChart.IS_IPAD) {
        this.toggleDoubleTapZoom(e.clientX, e.clientY);
        return;
      }

      // Double-click inside measure body -> open Measure Hub
      const barIdx = this.getBarIndexAtCoords(pt.x, pt.y);
      if (barIdx !== null) {
        if (this.onOpenBarHub) {
          this.onOpenBarHub(barIdx);
        } else {
          const snapped = snapPointForType(pt.x, pt.y, 'chord', null, this.layout);
          this.openInlineChordEditor(snapped.x, snapped.y);
        }
      }
    }

    closeInlineEditor(commit = true) {
      if (!this.inlineEditor) return;
      const { input, onCommit, cleanup } = this.inlineEditor;
      this.inlineEditor = null;
      if (commit && input.value.trim()) {
        onCommit(input.value.trim());
      }
      cleanup();
    }

    openInlineChordEditor(x, y) {
      this.closeInlineEditor(true);
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const barIdx = BandChart.findNearestBarIndexForCoords(layout, x, y);
      const barObj = layout.bars[barIdx];
      let targetX = x;
      if (barObj && Math.abs(y - barObj.top) <= 32) {
        const subdiv = this.getChordGridSubdiv();
        const slotW = barObj.width / subdiv;
        const sIdx = Math.max(0, Math.min(subdiv - 1, Math.floor((x - barObj.left) / slotW)));
        targetX = Math.round((barObj.left + sIdx * slotW + 2) * 10) / 10;
      }

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'inline-chord-editor is-left-aligned';
      input.placeholder = '和弦/文字';
      input.style.left = `${targetX}px`;
      input.style.top = `${y}px`;
      this.elementsLayer.appendChild(input);
      input.focus();

      let finished = false;
      const cleanup = () => {
        BandChart.ChordUI?.closeActiveChordMenu?.();
        if (input.parentNode) input.remove();
      };

      const commit = (advanceBeat = false) => {
        if (finished) return;
        const raw = input.value.trim();
        if (raw && BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(raw)) {
          this.onInvalidChord?.(raw);
          finished = true;
          this.inlineEditor = null;
          cleanup();
          return;
        }
        const val = BandChart.ChordInput ? BandChart.ChordInput.normalizeChordText(raw) : raw;
        finished = true;
        this.inlineEditor = null;
        cleanup();
        if (val) {
          const created = this.store.addElement({
            type: 'chord',
            text: val,
            x: targetX,
            y,
            fontSize: 17,
            color: '#111827',
            bold: true,
          });
          this.selectedId = created.id;
          this.onStateNotify?.();
        }
        if (advanceBeat) {
          const beatW = BandChart.GRID.barWidth / BandChart.GRID.subCols;
          let nextX = x + beatW;
          let nextY = y;
          if (nextX > BandChart.GRID.right - 8) {
            nextX = BandChart.GRID.left + 3;
            nextY = y + BandChart.GRID.rowStride;
          }
          if (nextY <= BandChart.GRID.top + BandChart.GRID.rows * BandChart.GRID.rowStride) {
            this.openInlineChordEditor(nextX, nextY);
          }
        }
      };

      BandChart.ChordUI?.attachChordAutocomplete(input, {
        getKey: () => this.store.state.song.key,
        getNotation: () => this.getChordNotation?.() || 'arabic',
        onSelect: () => commit(false),
        onInvalid: (bad) => this.onInvalidChord?.(bad),
      });

      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          commit(false);
        } else if (ev.key === 'Tab') {
          ev.preventDefault();
          commit(true);
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          if (finished) return;
          finished = true;
          this.inlineEditor = null;
          cleanup();
        }
      });

      input.addEventListener('blur', () => {
        if (!finished && this.inlineEditor && this.inlineEditor.input === input) {
          commit(false);
        }
      });

      this.inlineEditor = {
        input,
        onCommit: (val) => {
          this.store.addElement({ type: 'chord', text: val, x, y, fontSize: 17, color: '#111827', bold: true });
        },
        cleanup,
      };
    }

    openInlineEditExisting(item) {
      this.closeInlineEditor(true);
      const input = document.createElement('input');
      input.type = 'text';
      input.className = item.type === 'chord' ? 'inline-chord-editor is-left-aligned' : 'inline-chord-editor';
      const currentVal =
        item.type === 'volta'
          ? item.label
          : item.type === 'modulation'
          ? item.keyText
          : item.text;
      input.value = currentVal || '';
      input.style.left = `${item.x}px`;
      input.style.top = `${item.y}px`;
      this.elementsLayer.appendChild(input);
      input.focus();
      input.select();

      let finished = false;
      const cleanup = () => {
        BandChart.ChordUI?.closeActiveChordMenu?.();
        if (input.parentNode) input.remove();
      };

      const save = () => {
        if (finished) return;
        const raw = input.value.trim();
        if (item.type === 'chord' && raw && BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(raw)) {
          this.onInvalidChord?.(raw);
          finished = true;
          this.inlineEditor = null;
          cleanup();
          return;
        }
        finished = true;
        const val = item.type === 'chord' && BandChart.ChordInput ? BandChart.ChordInput.normalizeChordText(raw) : raw;
        this.inlineEditor = null;
        cleanup();
        if (!val) return;
        if (item.type === 'volta') {
          this.store.updateElement(item.id, { label: val });
        } else if (item.type === 'modulation') {
          this.store.updateElement(item.id, { keyText: val });
        } else {
          this.store.updateElement(item.id, { text: val });
        }
      };

      if (item.type === 'chord') {
        BandChart.ChordUI?.attachChordAutocomplete(input, {
          getKey: () => this.store.state.song.key,
          getNotation: () => this.getChordNotation?.() || 'arabic',
          onSelect: () => save(),
          onInvalid: (bad) => this.onInvalidChord?.(bad),
        });
      }

      input.addEventListener('keydown', (ev) => {
        if (item.type === 'jianpu' && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) {
          ev.preventDefault();
          const delta = ev.key === 'ArrowUp' ? 1 : -1;
          const nextVal = BandChart.SVG.stepJianpuToken(input.value, delta, ev.shiftKey);
          input.value = nextVal;
          this.store.updateElement(item.id, { text: nextVal }, false);
          return;
        }
        if (item.type === 'jianpu' && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
          ev.preventDefault();
          const dir = ev.key === 'ArrowRight' ? 1 : -1;
          save();
          const nextItem = this.findAdjacentJianpu(item, dir);
          if (nextItem) {
            this.selectedIds = new Set([nextItem.id]);
            this.renderElements();
            this.onStateNotify?.();
            this.openInlineEditExisting(nextItem);
          } else if (dir === 1) {
            // Create & edit a new jianpu note at the next beat/stem!
            const beatW = BandChart.GRID.barWidth / BandChart.GRID.subCols;
            let nextX = item.x + beatW;
            let nextY = item.y;
            if (nextX > BandChart.GRID.right - 8) {
              nextX = BandChart.GRID.left + beatW / 2;
              nextY = item.y + BandChart.GRID.rowStride;
            }
            if (nextY <= BandChart.GRID.top + BandChart.GRID.rows * BandChart.GRID.rowStride) {
              const snapped = snapPointForType(nextX, nextY, 'jianpu', this.store.getActivePage().elements);
              const created = this.store.addElement({
                type: 'jianpu',
                text: item.text || '1',
                x: snapped.x,
                y: snapped.y,
                color: item.color || '#111827',
                scale: item.scale || 1,
              });
              this.selectedIds = new Set([created.id]);
              this.openInlineEditExisting(created);
            }
          }
          return;
        }
        if (ev.key === 'Enter') {
          ev.preventDefault();
          save();
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          this.inlineEditor = null;
          cleanup();
        }
      });
      input.addEventListener('blur', () => {
        if (this.inlineEditor && this.inlineEditor.input === input) {
          save();
        }
      });

      this.inlineEditor = { input, onCommit: () => {}, cleanup };
    }

    findAdjacentJianpu(currentItem, dir = 1) {
      const G = BandChart.GRID;
      const list = this.store
        .getActivePage()
        .elements.filter((e) => e.type === 'jianpu')
        .sort((a, b) => {
          const rA = Math.round((a.y - G.top) / G.rowStride);
          const rB = Math.round((b.y - G.top) / G.rowStride);
          if (rA !== rB) return rA - rB;
          return a.x - b.x;
        });
      const idx = list.findIndex((e) => e.id === currentItem.id);
      if (idx === -1) return null;
      return list[idx + dir] || null;
    }

    updateSelectionClasses() {
      this.elementsLayer.querySelectorAll('.chart-element').forEach((node) => {
        node.classList.toggle('is-selected', this.selectedIds.has(node.dataset.id));
      });
    }

    getSelectedElement() {
      if (this.selectedIds.size !== 1) return null;
      const id = this.selectedIds.values().next().value;
      return this.store.getActivePage().elements.find((e) => e.id === id) || null;
    }

    getSelectedElements() {
      if (this.selectedIds.size === 0) return [];
      return this.store.getActivePage().elements.filter((e) => this.selectedIds.has(e.id));
    }

    deleteSelected() {
      if (this.selectedIds.size === 0) return false;
      const ids = Array.from(this.selectedIds);
      const ok = this.store.removeElements(ids);
      if (ok) {
        this.selectedIds.clear();
        this.onStateNotify?.();
      }
      return ok;
    }

    duplicateSelected() {
      const els = this.getSelectedElements();
      if (els.length === 0) return;
      const copies = els.map((el) => {
        const copy = { ...JSON.parse(JSON.stringify(el)), x: el.x + 18, y: el.y + 14 };
        delete copy.id;
        return copy;
      });
      const created = this.store.addElements(copies);
      this.selectedIds = new Set(created.map((c) => c.id));
      this.renderElements();
      this.onStateNotify?.();
    }

    nudgeSelected(dx, dy) {
      const els = this.getSelectedElements();
      if (els.length === 0) return;
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const maxW = (layout && layout.pageWidth) || BandChart.PAGE_WIDTH;
      const maxH = (layout && layout.pageHeight) || BandChart.PAGE_HEIGHT;
      const updates = els.map((el) => ({
        id: el.id,
        patch: {
          x: Math.max(8, Math.min(maxW - 8, Math.round((el.x + dx) * 10) / 10)),
          y: Math.max(8, Math.min(maxH - 8, Math.round((el.y + dy) * 10) / 10)),
        },
      }));
      this.store.updateElementsBatch(updates);
    }

    alignSelected(mode) {
      const els = this.getSelectedElements();
      if (els.length < 2) return;
      let updates = [];
      if (mode === 'x-avg') {
        const targetX = Math.round((els.reduce((sum, e) => sum + e.x, 0) / els.length) * 10) / 10;
        updates = els.map((e) => ({ id: e.id, patch: { x: targetX } }));
      } else if (mode === 'y-avg') {
        const targetY = Math.round((els.reduce((sum, e) => sum + e.y, 0) / els.length) * 10) / 10;
        updates = els.map((e) => ({ id: e.id, patch: { y: targetY } }));
      } else if (mode === 'distribute-x' && els.length >= 3) {
        const sorted = [...els].sort((a, b) => a.x - b.x);
        const minX = sorted[0].x;
        const maxX = sorted[sorted.length - 1].x;
        const step = (maxX - minX) / (sorted.length - 1);
        updates = sorted.map((e, i) => ({
          id: e.id,
          patch: { x: Math.round((minX + i * step) * 10) / 10 },
        }));
      }
      if (updates.length > 0) {
        this.store.updateElementsBatch(updates);
      }
    }

    render() {
      const state = this.store.state;
      const layout = BandChart.computePageLayout(state.song);
      this.layout = layout;

      this.sheetEl.style.width = `${layout.pageWidth}px`;
      this.sheetEl.style.height = `${layout.pageHeight}px`;
      this.container.style.width = `${Math.round(layout.pageWidth * this.zoom)}px`;
      this.container.style.height = `${Math.round(layout.pageHeight * this.zoom)}px`;
      this.guidesLayer.setAttribute('viewBox', `0 0 ${layout.pageWidth} ${layout.pageHeight}`);

      const dpr = Math.max(window.devicePixelRatio || 1, 2);
      if (this.canvasEl.width !== layout.pageWidth * dpr || this.canvasEl.height !== layout.pageHeight * dpr) {
        this.handwriting.setupCanvasResolution(layout.pageWidth, layout.pageHeight);
      }

      this.templateLayer.innerHTML = renderTemplateSVG(
        state.song.showInnerGrid,
        state.song,
        layout,
        true,
        this.getChordGridSubdiv()
      );
      this.renderDefaultWholeRests();
      this.renderBarSelection();
      this.setStartBarIndex(this.startBarIndex);

      if (document.activeElement !== this.keyInput) {
        this.keyInput.value = state.song.key || '';
      }
      if (document.activeElement !== this.tempoInput) {
        this.tempoInput.value = state.song.tempo || '';
      }
      if (document.activeElement !== this.titleInput) {
        this.titleInput.value = state.song.title || '';
      }

      this.renderElements();
      this.handwriting.render();
    }

    renderDefaultWholeRests() {
      const rests = computeEmptyMeasureWholeRests(this.store.getActivePage(), this.store.state.song, this.layout);
      this.defaultRestsLayer.innerHTML = rests
        .map(
          (r) =>
            `<div class="default-whole-rest anchor-center" style="left:${r.x}px;top:${r.y}px">${BandChart.SVG.renderRestSVG('whole', '#334155')}</div>`
        )
        .join('');
    }

    renderElements() {
      const page = this.store.getActivePage();
      const settings = this.store.state.settings;
      const layout = this.layout || BandChart.computePageLayout(this.store.state.song);
      const html = page.elements
        .map((el) => {
          const isSelected = this.selectedIds.has(el.id);
          const anchor = this.getAnchorClass(el);
          let viewEl = el;
          if (el.type === 'instrument' || el.type === 'repeat' || el.type === 'volta' || el.type === 'skip-bar' || el.type === 'hairpin') {
            const bIdx = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
            const bObj = layout.bars[bIdx];
            if (bObj) {
              viewEl = { ...el, _barLeft: bObj.left, _barWidth: bObj.width, _barHeight: bObj.height };
            }
          }
          return `<div class="chart-element ${anchor} ${isSelected ? 'is-selected' : ''}" data-id="${el.id}" data-type="${el.type}" style="left:${el.x}px;top:${el.y}px;${this.getElementExtraStyle(el)}">${buildElementInnerHTML(viewEl, settings)}</div>`;
        })
        .join('');
      this.elementsLayer.innerHTML = html;
    }
  }

  function computeEmptyMeasureWholeRests(page, song, layoutInput = null) {
    if (!song || song.defaultWholeRest === false) return [];
    const G = BandChart.GRID;
    const layout = layoutInput || BandChart.computePageLayout(song);
    const occupied = new Set();
    const contentTypes = new Set(['chord', 'rest', 'sixteenth', 'jianpu', 'skip-bar', 'instrument']);

    for (const el of page.elements || []) {
      if (!contentTypes.has(el.type)) continue;
      let barIdx = BandChart.findBarIndexForCoords(layout, el.x, el.y, 34);
      if (barIdx === null) {
        const near = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
        const nb = layout.bars[near];
        if (nb && el.y >= nb.top - 34 && el.y <= nb.bottom + 10) {
          barIdx = near;
        }
      }
      if (barIdx === null) continue;
      const bObj = layout.bars[barIdx];
      if (el.type === 'skip-bar') {
        const rowBars = layout.rows[bObj.row]?.bars || [];
        const span = Math.max(1, Math.min(6, Number(el.spanBars) || 1));
        for (let sb = bObj.bar; sb < Math.min(rowBars.length, bObj.bar + span); sb++) {
          occupied.add(rowBars[sb].index);
        }
      } else {
        occupied.add(barIdx);
      }
    }

    const rests = [];
    for (const bObj of layout.bars) {
      if (occupied.has(bObj.index)) continue;
      rests.push({
        row: bObj.row,
        bar: bObj.bar,
        x: Math.round((bObj.left + bObj.width / 2) * 10) / 10,
        y: Math.round((bObj.top + bObj.height / 2) * 10) / 10,
      });
    }
    return rests;
  }

  BandChart.Editor = {
    ChartEditor,
    renderTemplateSVG,
    buildElementInnerHTML,
    computeEmptyMeasureWholeRests,
    resolveNonOverlappingMarkerPos,
  };
})(window);
