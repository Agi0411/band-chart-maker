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

      this.isDrawing = false;
      this.activeStroke = null;
      this.erasedIdsInGesture = new Set();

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
      this.canvas.style.pointerEvents = mode === 'off' ? 'none' : 'auto';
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
      this.canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
      this.canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
      window.addEventListener('pointerup', (e) => this.onPointerUp(e));
      window.addEventListener('pointercancel', (e) => this.onPointerUp(e));
    }

    onPointerDown(e) {
      if (this.mode === 'off') return;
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

    onPointerUp() {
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
        this.store.addStroke(stroke);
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
      ctx.clearRect(0, 0, BandChart.PAGE_WIDTH, BandChart.PAGE_HEIGHT);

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
  };
})(window);
