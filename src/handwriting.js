(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
    if (l2 === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    const projX = x1 + t * (x2 - x1);
    const projY = y1 + t * (y2 - y1);
    return (px - projX) * (px - projX) + (py - projY) * (py - projY);
  }

  function drawSingleStroke(ctx, stroke) {
    const pts = stroke.points;
    if (!pts || pts.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke.color || '#111827';
    ctx.fillStyle = stroke.color || '#111827';
    ctx.lineWidth = stroke.width || 2.5;
    ctx.globalAlpha = stroke.isHighlighter ? 0.32 : 1;

    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, (stroke.width || 2.5) / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2;
      const midY = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawStrokesToContext(ctx, strokes) {
    if (!Array.isArray(strokes)) return;
    for (const stroke of strokes) {
      drawSingleStroke(ctx, stroke);
    }
  }

  // Offline Geometric + Blurred 24x24 Bitmap Template Handwriting Recognizer
  const NORM_SIZE = 24;
  let TEMPLATE_BANK = null;

  function blurGrid24(src) {
    const out = new Float32Array(NORM_SIZE * NORM_SIZE);
    const k = [1, 2, 1, 2, 4, 2, 1, 2, 1];
    for (let y = 0; y < NORM_SIZE; y++) {
      for (let x = 0; x < NORM_SIZE; x++) {
        let sum = 0;
        let wsum = 0;
        let ki = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < NORM_SIZE && ny >= 0 && ny < NORM_SIZE) {
              sum += src[ny * NORM_SIZE + nx] * k[ki];
              wsum += k[ki];
            }
            ki++;
          }
        }
        out[y * NORM_SIZE + x] = wsum > 0 ? sum / wsum : 0;
      }
    }
    return out;
  }

  function normalizeVector(arr) {
    let norm = 0;
    for (let i = 0; i < arr.length; i++) norm += arr[i] * arr[i];
    norm = Math.sqrt(norm) || 1;
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i++) out[i] = arr[i] / norm;
    return out;
  }

  function rasterizeStrokes24(strokes) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const st of strokes) {
      for (const p of st.points || []) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    }
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxY - minY);
    const c = document.createElement('canvas');
    c.width = NORM_SIZE;
    c.height = NORM_SIZE;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, NORM_SIZE, NORM_SIZE);

    const pad = 3;
    const avail = NORM_SIZE - pad * 2;
    const scale = Math.min(avail / w, avail / h);
    const offX = (NORM_SIZE - w * scale) / 2 - minX * scale;
    const offY = (NORM_SIZE - h * scale) / 2 - minY * scale;

    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.2;

    for (const st of strokes) {
      const pts = st.points || [];
      if (pts.length === 0) continue;
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x * scale + offX, pts[0].y * scale + offY, 1.3, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(pts[0].x * scale + offX, pts[0].y * scale + offY);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x * scale + offX, pts[i].y * scale + offY);
      }
      ctx.stroke();
    }

    const data = ctx.getImageData(0, 0, NORM_SIZE, NORM_SIZE).data;
    const bin = new Float32Array(NORM_SIZE * NORM_SIZE);
    for (let i = 0; i < bin.length; i++) {
      bin[i] = data[i * 4] / 255;
    }
    const blurred = blurGrid24(bin);
    return { bin, vec: normalizeVector(blurred), w, h, aspect: w / h, strokeCount: strokes.length };
  }

  function buildTemplateBank() {
    if (TEMPLATE_BANK) return TEMPLATE_BANK;
    const chars = [
      '0', '1', '2', '3', '4', '5', '6', '7', '9',
      'A', 'B', 'C', 'D', 'E', 'F', 'G',
      'm', 's', 'u', 'a', 'j', 'd', 'i', 'n',
      '#', 'b', '/', '-', 'X',
    ];
    const fonts = [
      'bold 19px Arial, Helvetica, sans-serif',
      '600 18px Georgia, serif',
    ];
    const angles = [-0.11, 0, 0.11];
    const bank = [];
    const c = document.createElement('canvas');
    c.width = NORM_SIZE;
    c.height = NORM_SIZE;
    const ctx = c.getContext('2d');

    for (const ch of chars) {
      for (const font of fonts) {
        for (const ang of angles) {
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, NORM_SIZE, NORM_SIZE);
          ctx.save();
          ctx.translate(NORM_SIZE / 2, NORM_SIZE / 2);
          ctx.rotate(ang);
          ctx.fillStyle = '#fff';
          ctx.font = font;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch, 0, 1);
          ctx.restore();

          // Trim rendered glyph to tight bbox and re-normalize onto 24x24 so position/size matches strokes
          const img = ctx.getImageData(0, 0, NORM_SIZE, NORM_SIZE).data;
          let gx0 = NORM_SIZE, gy0 = NORM_SIZE, gx1 = -1, gy1 = -1;
          for (let y = 0; y < NORM_SIZE; y++) {
            for (let x = 0; x < NORM_SIZE; x++) {
              if (img[(y * NORM_SIZE + x) * 4] > 40) {
                if (x < gx0) gx0 = x;
                if (x > gx1) gx1 = x;
                if (y < gy0) gy0 = y;
                if (y > gy1) gy1 = y;
              }
            }
          }
          if (gx1 < gx0) continue;

          const c2 = document.createElement('canvas');
          c2.width = NORM_SIZE;
          c2.height = NORM_SIZE;
          const ctx2 = c2.getContext('2d');
          ctx2.fillStyle = '#000';
          ctx2.fillRect(0, 0, NORM_SIZE, NORM_SIZE);
          const gw = Math.max(1, gx1 - gx0 + 1);
          const gh = Math.max(1, gy1 - gy0 + 1);
          const pad = 3;
          const avail = NORM_SIZE - pad * 2;
          const sc = Math.min(avail / gw, avail / gh);
          const dw = gw * sc;
          const dh = gh * sc;
          ctx2.drawImage(c, gx0, gy0, gw, gh, (NORM_SIZE - dw) / 2, (NORM_SIZE - dh) / 2, dw, dh);

          const img2 = ctx2.getImageData(0, 0, NORM_SIZE, NORM_SIZE).data;
          const raw = new Float32Array(NORM_SIZE * NORM_SIZE);
          for (let i = 0; i < raw.length; i++) raw[i] = img2[i * 4] / 255;
          bank.push({ ch, aspect: gw / gh, vec: normalizeVector(blurGrid24(raw)) });
        }
      }
    }

    // Add explicit synthetic polyline stroke templates for handwritten '1', '/', '-', '4', '7', 'X'
    const polyVariants = [
      { ch: '1', strokes: [{ points: [{ x: 12, y: 2 }, { x: 12, y: 22 }] }] },
      { ch: '1', strokes: [{ points: [{ x: 9, y: 5 }, { x: 13, y: 2 }, { x: 13, y: 22 }] }] },
      { ch: '/', strokes: [{ points: [{ x: 18, y: 2 }, { x: 6, y: 22 }] }] },
      { ch: '-', strokes: [{ points: [{ x: 2, y: 12 }, { x: 22, y: 12 }] }] },
      { ch: '7', strokes: [{ points: [{ x: 4, y: 4 }, { x: 19, y: 4 }, { x: 10, y: 22 }] }] },
      { ch: '4', strokes: [{ points: [{ x: 14, y: 3 }, { x: 4, y: 15 }, { x: 20, y: 15 }] }, { points: [{ x: 15, y: 3 }, { x: 15, y: 22 }] }] },
      { ch: 'X', strokes: [{ points: [{ x: 3, y: 3 }, { x: 21, y: 21 }] }, { points: [{ x: 21, y: 3 }, { x: 3, y: 21 }] }] },
      { ch: '#', strokes: [
        { points: [{ x: 8, y: 3 }, { x: 7, y: 21 }] },
        { points: [{ x: 16, y: 3 }, { x: 15, y: 21 }] },
        { points: [{ x: 3, y: 9 }, { x: 21, y: 9 }] },
        { points: [{ x: 3, y: 15 }, { x: 21, y: 15 }] },
      ] },
    ];
    for (const pv of polyVariants) {
      const r = rasterizeStrokes24(pv.strokes);
      bank.push({ ch: pv.ch, aspect: r.aspect, vec: r.vec });
    }

    TEMPLATE_BANK = bank;
    return bank;
  }

  function getStrokeBBox(strokes) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const st of strokes) {
      for (const p of st.points || []) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
    }
    return {
      minX, minY, maxX, maxY,
      w: Math.max(1, maxX - minX),
      h: Math.max(1, maxY - minY),
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
    };
  }

  function classifyGlyphStrokes(glyphStrokes) {
    const box = getStrokeBBox(glyphStrokes);
    // Single-stroke geometric fast paths for very thin horizontal '-' or vertical '1'/'/'
    if (glyphStrokes.length === 1) {
      const pts = glyphStrokes[0].points || [];
      if (pts.length >= 2) {
        if (box.w / box.h >= 2.8 && box.h < 14) {
          return { ch: '-', score: 0.92 };
        }
        if (box.h / box.w >= 2.6) {
          const p0 = pts[0];
          const p1 = pts[pts.length - 1];
          const slope = Math.abs(p1.x - p0.x) / Math.max(1, Math.abs(p1.y - p0.y));
          if (slope > 0.35 && slope < 1.35) {
            return { ch: '/', score: 0.85 };
          }
          return { ch: '1', score: 0.9 };
        }
      }
    }

    const bank = buildTemplateBank();
    const feat = rasterizeStrokes24(glyphStrokes);
    let bestCh = '1';
    let bestScore = -1;

    for (const tpl of bank) {
      let dot = 0;
      const v1 = feat.vec;
      const v2 = tpl.vec;
      for (let i = 0; i < v1.length; i++) dot += v1[i] * v2[i];

      // Mild aspect-ratio agreement bonus/penalty
      const aspectRatioDiff = Math.abs(Math.log(Math.max(0.15, feat.aspect) / Math.max(0.15, tpl.aspect)));
      const score = dot - aspectRatioDiff * 0.08;
      if (score > bestScore) {
        bestScore = score;
        bestCh = tpl.ch;
      }
    }
    return { ch: bestCh, score: bestScore };
  }

  function postProcessRecognizedWord(rawChars, box) {
    let text = rawChars.join('');
    // Uppercase slash bass / fix common chord confusions
    text = text.replace(/^([a-g])/, (m) => m.toUpperCase());
    // Single 'X' drawn across a large bar area stays 'X'
    if (text === 'x') text = 'X';
    if (BandChart.ChordInput && BandChart.ChordInput.isValidChordText(text)) {
      text = BandChart.ChordInput.normalizeChordText(text);
    }
    return text;
  }

  function recognizeStrokesClusters(strokes) {
    const penStrokes = (strokes || []).filter((s) => !s.isHighlighter && Array.isArray(s.points) && s.points.length > 0);
    if (penStrokes.length === 0) return [];

    const items = penStrokes.map((st) => ({ st, box: getStrokeBBox([st]) }));
    items.sort((a, b) => a.box.minX - b.box.minX);

    // 1. Group strokes into word/phrase clusters
    const wordClusters = [];
    for (const it of items) {
      let placed = null;
      for (const wc of wordClusters) {
        const yOverlap = Math.min(wc.box.maxY, it.box.maxY) - Math.max(wc.box.minY, it.box.minY);
        const minH = Math.min(wc.box.h, it.box.h);
        const sameLine = yOverlap > -Math.max(12, minH * 0.55);
        const hGap = Math.max(it.box.minX - wc.box.maxX, wc.box.minX - it.box.maxX);
        const maxAllowedGap = Math.max(24, Math.max(wc.box.h, it.box.h) * 0.85);
        if (sameLine && hGap <= maxAllowedGap) {
          placed = wc;
          break;
        }
      }
      if (placed) {
        placed.items.push(it);
        placed.box = getStrokeBBox(placed.items.map((x) => x.st));
      } else {
        wordClusters.push({ items: [it], box: { ...it.box } });
      }
    }

    // 2. Within each word cluster, split horizontally non-overlapping glyphs & classify
    const results = [];
    for (const wc of wordClusters) {
      const sorted = [...wc.items].sort((a, b) => a.box.minX - b.box.minX);
      const glyphs = [];
      for (const it of sorted) {
        const lastG = glyphs[glyphs.length - 1];
        if (lastG) {
          const xOverlap = Math.min(lastG.box.maxX, it.box.maxX) - Math.max(lastG.box.minX, it.box.minX);
          const minW = Math.min(lastG.box.w, it.box.w);
          const mergeThreshold = -Math.max(2, wc.box.h * 0.08);
          if (xOverlap > mergeThreshold || xOverlap / Math.max(1, minW) > 0.2) {
            lastG.strokes.push(it.st);
            lastG.box = getStrokeBBox(lastG.strokes);
            continue;
          }
        }
        glyphs.push({ strokes: [it.st], box: { ...it.box } });
      }

      const recognizedChars = glyphs.map((g) => classifyGlyphStrokes(g.strokes).ch);
      const text = postProcessRecognizedWord(recognizedChars, wc.box);
      results.push({
        text,
        x: wc.box.minX,
        y: wc.box.cy,
        box: wc.box,
        strokeIds: wc.items.map((x) => x.st.id).filter(Boolean),
      });
    }
    return results;
  }

  class HandwritingController {
    constructor(canvas, store) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.store = store;

      this.mode = 'off'; // 'off' | 'pen' | 'highlighter' | 'eraser'
      this.color = '#111827';
      this.width = 2.5;
      this.highlighterColor = '#facc15';
      this.highlighterWidth = 14;
      this.autoRecognize = true;
      this.pencilOnly = Boolean(BandChart.IS_IPAD);
      this.pendingStrokeIds = [];
      this.recognizeTimer = null;
      this.onRecognizeBurst = null;

      this.isDrawing = false;
      this.activeStroke = null;
      this.erasedIdsInGesture = new Set();
      this.activeTouchPointers = new Set();

      this.setupCanvasResolution();
      this.bindEvents();
    }

    setupCanvasResolution(pageWidth = BandChart.PAGE_WIDTH, pageHeight = BandChart.PAGE_HEIGHT) {
      const dpr = Math.max(window.devicePixelRatio || 1, 2);
      this.dpr = dpr;
      this.pageWidth = pageWidth;
      this.pageHeight = pageHeight;
      this.canvas.width = pageWidth * dpr;
      this.canvas.height = pageHeight * dpr;
    }

    setMode(mode) {
      this.mode = mode;
      if (mode !== 'pen') {
        clearTimeout(this.recognizeTimer);
        this.pendingStrokeIds = [];
      }
      this.canvas.style.pointerEvents = mode === 'off' ? 'none' : 'auto';
      this.updateCanvasTouchAction();
      if (mode === 'pen') {
        this.canvas.style.cursor = 'crosshair';
      } else if (mode === 'highlighter') {
        this.canvas.style.cursor = 'cell';
      } else if (mode === 'eraser') {
        this.canvas.style.cursor = 'grab';
      } else {
        this.canvas.style.cursor = 'default';
      }
    }

    setPencilOnly(enabled) {
      this.pencilOnly = Boolean(enabled);
      if (this.pencilOnly && this.isDrawing && this.activeTouchPointers.size > 0) {
        this.cancelActiveStroke();
      }
      this.updateCanvasTouchAction();
    }

    updateCanvasTouchAction() {
      if (!this.canvas) return;
      if (this.mode === 'off') {
        this.canvas.style.touchAction = 'auto';
      } else if (this.pencilOnly) {
        // Allow finger scrolling & 2-finger pinch zoom while stylus draws cleanly
        this.canvas.style.touchAction = 'pan-x pan-y';
      } else {
        this.canvas.style.touchAction = 'none';
      }
    }

    setPenColor(color) {
      this.color = color;
    }

    setPenWidth(width) {
      this.width = Number(width) || 2.5;
    }

    setHighlighterColor(color) {
      this.highlighterColor = color;
    }

    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      const pw = this.pageWidth || BandChart.PAGE_WIDTH;
      const ph = this.pageHeight || BandChart.PAGE_HEIGHT;
      const scaleX = pw / rect.width;
      const scaleY = ph / rect.height;
      return {
        x: Math.round((e.clientX - rect.left) * scaleX * 10) / 10,
        y: Math.round((e.clientY - rect.top) * scaleY * 10) / 10,
      };
    }

    bindEvents() {
      if (this.canvas.dataset.hwBound) return;
      this.canvas.dataset.hwBound = '1';
      this.canvas.addEventListener(
        'touchstart',
        (e) => {
          if (this.mode === 'off') return;
          if (!this.pencilOnly) return;
          // In Apple Pencil lock mode, prevent Safari scrolling ONLY when stylus touches; let finger touch pass through for scroll/pinch
          const hasStylus = e.touches && Array.from(e.touches).some((t) => t.touchType === 'stylus');
          if (hasStylus) {
            e.preventDefault();
          }
        },
        { passive: false }
      );
      this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
      this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
      window.addEventListener('pointerup', (e) => this.onPointerUp(e));
      window.addEventListener('pointercancel', (e) => this.onPointerUp(e));
    }

    cancelActiveStroke() {
      clearTimeout(this.recognizeTimer);
      this.pendingStrokeIds = [];
      this.isDrawing = false;
      this.activeStroke = null;
      this.erasedIdsInGesture.clear();
      this.render();
    }

    onPointerDown(e) {
      if (this.mode === 'off') return;
      if (this.pencilOnly && e.pointerType === 'touch') {
        // Touch input locked: ignore finger/palm touches, only accept Apple Pencil ('pen')
        return;
      }
      if (e.pointerType === 'touch') {
        this.activeTouchPointers.add(e.pointerId);
        if (this.activeTouchPointers.size >= 2) {
          this.cancelActiveStroke();
          return;
        }
      }
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      this.canvas.setPointerCapture?.(e.pointerId);
      this.isDrawing = true;
      const pt = this.getCanvasPoint(e);

      if (this.mode === 'eraser') {
        this.erasedIdsInGesture = new Set();
        this.eraseAtPoint(pt);
        return;
      }

      const isHighlighter = this.mode === 'highlighter';
      this.activeStroke = {
        color: isHighlighter ? this.highlighterColor : this.color,
        width: isHighlighter ? this.highlighterWidth : this.width,
        isHighlighter,
        points: [pt],
      };
      this.render();
    }

    onPointerMove(e) {
      if (this.pencilOnly && e.pointerType === 'touch') return;
      if (this.activeTouchPointers.size >= 2) {
        this.cancelActiveStroke();
        return;
      }
      if (!this.isDrawing) return;
      const pt = this.getCanvasPoint(e);

      if (this.mode === 'eraser') {
        this.eraseAtPoint(pt);
        return;
      }

      if (!this.activeStroke) return;
      const pts = this.activeStroke.points;
      const last = pts[pts.length - 1];
      const dx = pt.x - last.x;
      const dy = pt.y - last.y;
      if (dx * dx + dy * dy < 1.5) return; // filter jitter
      pts.push(pt);
      this.render();
    }

    onPointerUp(e) {
      if (e && e.pointerType === 'touch') {
        this.activeTouchPointers.delete(e.pointerId);
      }
      if (!this.isDrawing) return;
      this.isDrawing = false;

      if (this.mode === 'eraser') {
        if (this.erasedIdsInGesture.size > 0) {
          this.store.removeStrokesByIds(Array.from(this.erasedIdsInGesture));
          this.erasedIdsInGesture.clear();
        }
        return;
      }

      if (this.activeStroke && this.activeStroke.points.length > 0) {
        const stroke = this.activeStroke;
        this.activeStroke = null;
        const added = this.store.addStroke(stroke);
        if (this.autoRecognize && !stroke.isHighlighter && added && added.id) {
          this.pendingStrokeIds.push(added.id);
          clearTimeout(this.recognizeTimer);
          this.recognizeTimer = setTimeout(() => {
            const ids = [...this.pendingStrokeIds];
            this.pendingStrokeIds = [];
            if (ids.length > 0) this.onRecognizeBurst?.(ids);
          }, 950);
        }
      }
    }

    eraseAtPoint(pt) {
      const page = this.store.getActivePage();
      const radius = 12;
      let hitNew = false;

      for (const stroke of page.strokes) {
        if (this.erasedIdsInGesture.has(stroke.id)) continue;
        const threshold = radius + (stroke.width || 2.5) / 2;
        const threshSq = threshold * threshold;
        const pts = stroke.points;
        if (!pts || pts.length === 0) continue;

        let touched = false;
        if (pts.length === 1) {
          const dx = pt.x - pts[0].x;
          const dy = pt.y - pts[0].y;
          touched = dx * dx + dy * dy <= threshSq;
        } else {
          for (let i = 0; i < pts.length - 1; i++) {
            if (distToSegmentSq(pt.x, pt.y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= threshSq) {
              touched = true;
              break;
            }
          }
        }
        if (touched) {
          this.erasedIdsInGesture.add(stroke.id);
          hitNew = true;
        }
      }

      if (hitNew) {
        this.render();
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.pageWidth || BandChart.PAGE_WIDTH, this.pageHeight || BandChart.PAGE_HEIGHT);

      const page = this.store.getActivePage();
      const visibleStrokes = page.strokes.filter((s) => !this.erasedIdsInGesture.has(s.id));
      drawStrokesToContext(ctx, visibleStrokes);

      if (this.activeStroke) {
        drawSingleStroke(ctx, this.activeStroke);
      }
      ctx.restore();
    }
  }

  BandChart.Handwriting = {
    HandwritingController,
    drawStrokesToContext,
    recognizeStrokesClusters,
  };
})(window);
