(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  function escapeXML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPageToPrintNode(page, song, settings) {
    const layout = BandChart.computePageLayout(song);
    const pageEl = document.createElement('div');
    pageEl.className = 'print-page';
    pageEl.style.width = `${layout.pageWidth}px`;
    pageEl.style.height = `${layout.pageHeight}px`;

    // Template SVG
    const tplWrap = document.createElement('div');
    tplWrap.className = 'template-layer';
    tplWrap.innerHTML = BandChart.Editor.renderTemplateSVG(song.showInnerGrid, song, layout);
    pageEl.appendChild(tplWrap);

    // Header text
    const headerWrap = document.createElement('div');
    headerWrap.className = 'header-inputs-layer';
    headerWrap.innerHTML = `
      <div class="print-key-val">${escapeXML(song.key || '')}</div>
      <div class="print-tempo-val">${escapeXML(song.tempo || '')}</div>
      <div class="print-title-val">${escapeXML(song.title || '')}</div>
    `;
    pageEl.appendChild(headerWrap);

    // Default whole rests for empty measures
    const defaultRestWrap = document.createElement('div');
    defaultRestWrap.className = 'default-rests-layer';
    const defaultRests = BandChart.Editor.computeEmptyMeasureWholeRests(page, song, layout);
    defaultRestWrap.innerHTML = defaultRests
      .map(
        (r) =>
          `<div class="default-whole-rest anchor-center" style="left:${r.x}px;top:${r.y}px">${BandChart.SVG.renderRestSVG('whole', '#334155')}</div>`
      )
      .join('');
    pageEl.appendChild(defaultRestWrap);

    // Elements
    const elWrap = document.createElement('div');
    elWrap.className = 'elements-layer';
    elWrap.innerHTML = page.elements
      .map((el) => {
        let anchor = 'anchor-topleft';
        let extraStyle = '';
        if (el.type === 'chord') {
          anchor = 'anchor-left-center';
        } else if (el.type === 'sixteenth') {
          anchor = 'anchor-rhythm';
          extraStyle = `margin-top:${(-8 * (el.scale || 1)).toFixed(2)}px;`;
        } else if (el.type === 'rest' || el.type === 'jianpu' || el.type === 'timesig' || el.type === 'accidental' || el.type === 'dot') {
          anchor = 'anchor-center';
        } else if (el.type === 'repeat') {
          anchor =
            el.signId === 'segno' ||
            el.signId === 'coda' ||
            el.signId === 'ds' ||
            el.signId === 'dc' ||
            el.signId === 'fine' ||
            el.signId === 'to-coda'
              ? 'anchor-center-top'
              : 'anchor-barline';
        } else if (el.type === 'modulation') {
          anchor = 'anchor-center-top';
        }
        let viewEl = el;
        if (el.type === 'repeat' || el.type === 'volta' || el.type === 'skip-bar' || el.type === 'hairpin') {
          const bIdx = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
          const bObj = layout.bars[bIdx];
          if (bObj) viewEl = { ...el, _barWidth: bObj.width, _barHeight: bObj.height };
        }
        return `<div class="chart-element ${anchor}" style="left:${el.x}px;top:${el.y}px;${extraStyle}">${BandChart.Editor.buildElementInnerHTML(viewEl, settings)}</div>`;
      })
      .join('');
    pageEl.appendChild(elWrap);

    // Handwriting canvas rendered at 2x
    const canvas = document.createElement('canvas');
    canvas.className = 'handwriting-canvas';
    const dpr = 2;
    canvas.width = layout.pageWidth * dpr;
    canvas.height = layout.pageHeight * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    BandChart.Handwriting.drawStrokesToContext(ctx, page.strokes);
    pageEl.appendChild(canvas);

    return pageEl;
  }

  function printAllPages(store) {
    const printRoot = document.getElementById('print-root');
    if (!printRoot) {
      window.print();
      return;
    }
    printRoot.innerHTML = '';
    const { pages, song, settings } = store.state;
    pages.forEach((page) => {
      printRoot.appendChild(renderPageToPrintNode(page, song, settings));
    });

    const cleanup = () => {
      printRoot.innerHTML = '';
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => {
      window.print();
    }, 60);
  }

  /**
   * Builds a pure standalone SVG (no foreignObject) for taint-free PNG export.
   */
  function buildStandalonePageSVG(page, song, settings) {
    const G = BandChart.GRID;
    const layout = BandChart.computePageLayout(song);
    const W = layout.pageWidth;
    const H = layout.pageHeight;

    // Strip the outer <svg ...> from renderTemplateSVG so we can embed inside one SVG
    const tpl = BandChart.Editor.renderTemplateSVG(song.showInnerGrid, song, layout, false)
      .replace(/^<svg[^>]*>/, '')
      .replace(/<\/svg>$/, '');

    let headerText = `
      <text x="90" y="38" font-family="Georgia, 'Noto Serif TC', serif" font-size="16" font-weight="700" fill="#111827">${escapeXML(song.key || '')}</text>
      <text x="112" y="64" font-family="Georgia, 'Noto Serif TC', serif" font-size="16" font-weight="700" fill="#111827">${escapeXML(song.tempo || '')}</text>
      <text x="${Math.round(W * 0.52)}" y="49" text-anchor="middle" font-family="'Noto Sans TC', 'PingFang TC', sans-serif" font-size="22" font-weight="700" fill="#111827">${escapeXML(song.title || '')}</text>
    `;

    let defaultRestsSVG = '';
    const defaultRests = BandChart.Editor.computeEmptyMeasureWholeRests(page, song, layout);
    for (const r of defaultRests) {
      const w = 22;
      const h = 25;
      defaultRestsSVG += BandChart.SVG.renderRestSVG('whole', '#334155').replace(
        /^<svg[^>]*>/,
        `<svg x="${r.x - w / 2}" y="${r.y - h / 2}" width="${w}" height="${h}" viewBox="0 0 36 40">`
      );
    }

    const paintPriority = (el) => {
      if (el.type === 'skip-bar') return 0;
      if (el.type === 'repeat' || el.type === 'volta') return 1;
      return 2;
    };
    const orderedElements = [...page.elements].sort((a, b) => paintPriority(a) - paintPriority(b));

    let elementsSVG = '';
    for (const el of orderedElements) {
      const color = el.color || '#111827';
      const nearBar = layout.bars[BandChart.findNearestBarIndexForCoords(layout, el.x, el.y)] || { width: G.barWidth, height: G.rowHeight };
      if (el.type === 'chord') {
        const fs = el.fontSize || 17;
        const fw = el.bold === false ? 500 : 700;
        const innerChord = BandChart.ChordInput?.formatChordSVGInner
          ? BandChart.ChordInput.formatChordSVGInner(el.text || '', fs)
          : escapeXML(el.text || '');
        elementsSVG += `<text x="${el.x}" y="${el.y + fs * 0.35}" text-anchor="start" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="${fs}" font-weight="${fw}" fill="${color}">${innerChord}</text>`;
      } else if (el.type === 'section') {
        const text = el.text || 'Verse';
        const w = Math.max(46, text.length * 9.5 + 16);
        const isSolid = el.style === 'solid';
        const fill = isSolid ? color : '#ffffff';
        const fg = isSolid ? '#ffffff' : color;
        elementsSVG += `<g transform="translate(${el.x}, ${el.y})">
          <rect x="0" y="0" width="${w}" height="20" rx="4" fill="${fill}" stroke="${color}" stroke-width="1.5"/>
          <text x="${w / 2}" y="14" text-anchor="middle" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${fg}">${escapeXML(text)}</text>
        </g>`;
      } else if (el.type === 'instrument') {
        const text = el.text || 'Pad';
        const isDrum = BandChart.Audio?.normalizeInstrumentKind(text) === 'drum';
        const hasDrumNotation =
          isDrum && el.showDrumNotation !== false && BandChart.SVG?.hasAnyDrumHit?.(el.drumPattern);
        const hasMel =
          !isDrum && el.melodyMode !== 'chord' && Array.isArray(el.melodyPattern) && el.melodyPattern.some(Boolean);
        if (hasMel || hasDrumNotation) {
          const cleanLabel = text.replace(/[：:]\s*$/, '');
          const prefixText = isDrum
            ? /cross\s*stick/i.test(cleanLabel) && !/^dr\b/i.test(cleanLabel)
              ? 'CS：'
              : 'Dr：'
            : `${cleanLabel}：`;
          const rowW = Math.max(88, Math.round(nearBar.width - 8));
          const zx = Math.round((nearBar.left + 4) * 10) / 10;
          const prefixEstW = Array.from(prefixText).reduce(
            (acc, ch) => acc + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 11.5 : 7),
            4
          );
          const svgW = Math.max(54, Math.round(rowW - prefixEstW));
          const svgH = hasDrumNotation ? 28 : 22;
          elementsSVG += `<text x="${zx}" y="${el.y + 14}" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="11" font-weight="700" fill="${color}">${escapeXML(prefixText)}</text>`;
          const inner = (hasDrumNotation
            ? BandChart.SVG.renderDrumBarNotationSVG(el.drumPattern, { width: svgW, height: svgH, color })
            : BandChart.SVG.renderZhuozhuoBarMelodySVG(el.melodyPattern, {
                width: svgW,
                height: svgH,
                color,
                fontSize: 9.5,
              })
          ).replace(/^<svg[^>]*>/, `<svg x="${zx + prefixEstW}" y="${el.y}" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">`);
          elementsSVG += inner;
        } else {
          elementsSVG += `<text x="${el.x + 2}" y="${el.y + 12}" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="11" font-weight="700" fill="${color}">${escapeXML(text)}</text>`;
        }
      } else if (el.type === 'rest') {
        const scale = el.scale || 1;
        const w = 20 * scale;
        const h = 23 * scale;
        const inner = BandChart.SVG.renderRestSVG(el.restId, color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x - w / 2}" y="${el.y - h / 2}" width="${w}" height="${h}" viewBox="0 0 36 40">`);
        elementsSVG += inner;
      } else if (el.type === 'accidental') {
        const scale = el.scale || 1;
        const w = 16 * scale;
        const h = 19 * scale;
        const inner = BandChart.SVG.renderAccidentalSVG(el.accId || 'sharp', color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x - w / 2}" y="${el.y - h / 2}" width="${w}" height="${h}" viewBox="0 0 24 28">`);
        elementsSVG += inner;
      } else if (el.type === 'dot') {
        const scale = el.scale || 1;
        const sz = 12 * scale;
        const inner = BandChart.SVG.renderRhythmDotSVG(color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x - sz / 2}" y="${el.y - sz / 2}" width="${sz}" height="${sz}" viewBox="0 0 16 16">`);
        elementsSVG += inner;
      } else if (el.type === 'jianpu') {
        const scale = el.scale || 1;
        const w = 16 * scale;
        const h = 20 * scale;
        const inner = BandChart.SVG.renderStandaloneJianpuSVG(el.text || '1', color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x - w / 2}" y="${el.y - h / 2}" width="${w}" height="${h}" viewBox="0 0 28 34">`);
        elementsSVG += inner;
      } else if (el.type === 'skip-bar') {
        const spanBars = Math.max(1, Math.min(6, Number(el.spanBars) || 1));
        const w = spanBars * nearBar.width;
        const h = nearBar.height;
        const inner = BandChart.SVG.renderSkipBarSVG(spanBars, color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x}" y="${el.y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`);
        elementsSVG += inner;
      } else if (el.type === 'sixteenth') {
        const scale = el.scale || 1;
        const showNums = el.showNumbers !== undefined ? el.showNumbers : settings.showPatternNumbers;
        const style = el.notationStyle || settings.sixteenthStyle || 'sustained';
        const scales = Array.isArray(el.scales) ? el.scales : [];
        const hasScales = scales.some((s) => String(s || '').trim() !== '');
        const baseH = hasScales ? (showNums ? 31 : 25) : showNums ? 23 : 16;
        const w = 27 * scale;
        const h = baseH * scale;
        const vbH = hasScales ? (showNums ? 55 : 44) : showNums ? 40 : 28;
        const inner = BandChart.SVG.renderSixteenthPatternSVG(el.patternId, {
          color,
          notationStyle: style,
          showNumbers: showNums,
          scales,
          scaleColor: el.scaleColor || '#1d4ed8',
        }).replace(/^<svg[^>]*>/, `<svg x="${el.x - w / 2}" y="${el.y - 8 * scale}" width="${w}" height="${h}" viewBox="0 0 48 ${vbH}">`);
        elementsSVG += inner;
      } else if (el.type === 'timesig') {
        const scale = el.scale || 1;
        elementsSVG += `<g transform="translate(${el.x}, ${el.y}) scale(${scale})">
          <text x="0" y="-4" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${color}">${escapeXML(el.numerator || '4')}</text>
          <text x="0" y="18" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="700" fill="${color}">${escapeXML(el.denominator || '4')}</text>
        </g>`;
      } else if (el.type === 'repeat') {
        const signId = el.signId;
        if (signId === 'ds' || signId === 'dc' || signId === 'fine' || signId === 'to-coda') {
          const textMap = { ds: 'D.S. al Coda', dc: 'D.C. al Fine', fine: 'Fine', 'to-coda': 'To Coda' };
          elementsSVG += `<text x="${el.x}" y="${el.y + 14}" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="700" font-style="italic" fill="${color}">${escapeXML(el.text || textMap[signId] || signId)}</text>`;
        } else if (signId === 'segno' || signId === 'coda') {
          const inner = BandChart.SVG.renderRepeatSignSVG(signId, color)
            .replace(/^<svg[^>]*>/, `<svg x="${el.x - 14}" y="${el.y}" width="28" height="28" viewBox="0 0 36 36">`);
          elementsSVG += inner;
        } else {
          const w = signId === 'repeat-both' ? 36 : signId === 'repeat-start' || signId === 'repeat-end' ? 28 : 18;
          const inner = BandChart.SVG.renderRepeatSignSVG(signId, color)
            .replace(/^<svg[^>]*>/, `<svg x="${el.x - w / 2}" y="${el.y}" width="${w}" height="${nearBar.height}" viewBox="0 0 ${w} 78">`);
          elementsSVG += inner;
        }
      } else if (el.type === 'volta') {
        const spanBars = Math.max(0.5, Math.min(6, Number(el.spanBars) || 1));
        const w = spanBars * nearBar.width;
        elementsSVG += `<g transform="translate(${el.x}, ${el.y})">
          <path d="M0 18 L0 0 L${w} 0 L${w} 10" fill="none" stroke="${color}" stroke-width="1.8"/>
          <text x="6" y="14" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="12" font-weight="700" fill="${color}">${escapeXML(el.label || '1.')}</text>
        </g>`;
      } else if (el.type === 'modulation') {
        const label = `↗ Key = ${el.keyText || 'D'}`;
        const w = Math.max(66, label.length * 8 + 14);
        elementsSVG += `<g transform="translate(${el.x - w / 2}, ${el.y})">
          <rect x="0" y="0" width="${w}" height="20" rx="4" fill="#fffbeb" stroke="${color}" stroke-width="1.6"/>
          <text x="${w / 2}" y="14" text-anchor="middle" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${color}">${escapeXML(label)}</text>
        </g>`;
      } else if (el.type === 'expression') {
        const styleAttr = el.italic ? ' font-style="italic"' : '';
        elementsSVG += `<text x="${el.x + 2}" y="${el.y + 13}" font-family="'Noto Sans TC', system-ui, sans-serif" font-size="12" font-weight="700"${styleAttr} fill="${color}">${escapeXML(el.text || 'Free Tempo')}</text>`;
      } else if (el.type === 'tempo-feel') {
        const scale = el.scale || 1;
        const w = 64 * scale;
        const h = 24 * scale;
        const inner = BandChart.SVG.renderTempoFeelSVG(el.feel || 'half', color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x}" y="${el.y}" width="${w}" height="${h}" viewBox="0 0 64 24">`);
        elementsSVG += inner;
      } else if (el.type === 'hairpin') {
        const spanBars = Math.max(0.5, Math.min(6, Number(el.spanBars) || 1));
        const w = Math.max(40, Math.round(spanBars * nearBar.width * 0.92));
        const inner = BandChart.SVG.renderHairpinSVG(el.dir || 'cresc', w, color)
          .replace(/^<svg[^>]*>/, `<svg x="${el.x}" y="${el.y}" width="${w}" height="18" viewBox="0 0 ${w} 18">`);
        elementsSVG += inner;
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>
      ${tpl}
      ${defaultRestsSVG}
      ${headerText}
      ${elementsSVG}
    </svg>`;
  }

  async function renderPageToCanvas(page, song, settings, scale = 2) {
    const layout = BandChart.computePageLayout(song);
    const svgStr = buildStandalonePageSVG(page, song, settings);
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = layout.pageWidth * scale;
    canvas.height = layout.pageHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, layout.pageWidth, layout.pageHeight);
    ctx.drawImage(img, 0, 0, layout.pageWidth, layout.pageHeight);
    URL.revokeObjectURL(url);

    BandChart.Handwriting.drawStrokesToContext(ctx, page.strokes);
    return canvas;
  }

  async function buildCurrentPagePNGBlob(store) {
    const page = store.getActivePage();
    const { song, settings, activePageIndex } = store.state;
    const canvas = await renderPageToCanvas(page, song, settings, 2);
    const safeTitle = (song.title || 'band-chart').replace(/[\\/:*?"<>|]/g, '_');
    const filename = `${safeTitle}_p${activePageIndex + 1}.png`;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    return { blob, filename };
  }

  async function exportCurrentPagePNG(store) {
    const { blob, filename } = await buildCurrentPagePNGBlob(store);
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(dlUrl);
  }

  function dataUrlToBytes(dataUrl) {
    const base64 = dataUrl.split(',')[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function buildAllPagesPDFBlob(store) {
    const { pages, song, settings } = store.state;
    const enc = new TextEncoder();
    const chunks = [];
    let offset = 0;

    function pushStr(s) {
      const b = enc.encode(s);
      chunks.push(b);
      offset += b.length;
    }

    function pushBytes(b) {
      chunks.push(b);
      offset += b.length;
    }

    const pageCount = pages.length;
    const layout = BandChart.computePageLayout(song);
    const pdfW = layout.pdfW || 595.28;
    const pdfH = layout.pdfH || Math.round((pdfW * (layout.pageHeight / layout.pageWidth)) * 100) / 100;

    const offsets = {};
    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    let nextId = 3;

    const renderedPages = [];
    for (const p of pages) {
      const canvas = await renderPageToCanvas(p, song, settings, 2);
      const jpegBytes = dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92));
      renderedPages.push({
        w: canvas.width,
        h: canvas.height,
        bytes: jpegBytes,
        imgId: nextId++,
        contentId: nextId++,
        pageId: nextId++,
      });
    }

    offsets[1] = offset;
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    offsets[2] = offset;
    const kids = renderedPages.map((rp) => `${rp.pageId} 0 R`).join(' ');
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [ ${kids} ] /Count ${pageCount} >>\nendobj\n`);

    for (const rp of renderedPages) {
      offsets[rp.imgId] = offset;
      pushStr(
        `${rp.imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${rp.w} /Height ${rp.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${rp.bytes.length} >>\nstream\n`
      );
      pushBytes(rp.bytes);
      pushStr('\nendstream\nendobj\n');

      const streamCmd = `q\n${pdfW.toFixed(2)} 0 0 ${pdfH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
      offsets[rp.contentId] = offset;
      pushStr(`${rp.contentId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);

      offsets[rp.pageId] = offset;
      pushStr(
        `${rp.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${pdfW.toFixed(2)} ${pdfH.toFixed(2)} ] /Resources << /XObject << /Im0 ${rp.imgId} 0 R >> >> /Contents ${rp.contentId} 0 R >>\nendobj\n`
      );
    }

    const totalObjs = nextId;
    const xrefStart = offset;
    pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
    for (let id = 1; id < totalObjs; id++) {
      pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    const blob = new Blob(chunks, { type: 'application/pdf' });
    const safeTitle = (song.title || 'band-chart').replace(/[\\/:*?"<>|]/g, '_');
    return { blob, filename: `${safeTitle}_GoodNotes.pdf` };
  }

  async function exportAllPagesPDF(store, filenameOverride = null) {
    const { blob, filename } = await buildAllPagesPDFBlob(store);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filenameOverride || filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildProjectBlob(store) {
    const json = store.exportJSON();
    const safeTitle = (store.state.song.title || 'band-chart').replace(/[\\/:*?"<>|]/g, '_');
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    return { blob, filename: `${safeTitle}.bandchart.json` };
  }

  function exportJSONFile(store) {
    const { blob, filename } = buildProjectBlob(store);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  BandChart.Export = {
    printAllPages,
    exportCurrentPagePNG,
    exportAllPagesPDF,
    exportJSONFile,
    buildCurrentPagePNGBlob,
    buildAllPagesPDFBlob,
    buildProjectBlob,
  };
})(window);
