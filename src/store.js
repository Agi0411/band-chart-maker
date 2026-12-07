(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});
  const STORAGE_KEY = 'band-chart-maker:v1';

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createEmptyPage() {
    return {
      id: uid('page'),
      elements: [],
      strokes: [],
    };
  }

  function createDefaultState() {
    return {
      format: 'band-chart-project',
      version: 3,
      song: {
        title: '',
        key: 'C',
        tempo: '120',
        paperSize: 'A4',
        showInnerGrid: true,
        defaultWholeRest: true,
        drumSoundMode: 'electronic',
        lineup: BandChart.DEFAULT_INSTRUMENTS.map((i) => ({ id: i.id, label: i.label, color: i.color })),
        gridConfig: {
          barsPerRow: null,
          rowBarsMap: {},
          globalWidthDelta: 0,
          globalHeightDelta: 0,
          barWidthDeltas: {},
          barHeightDeltas: {},
        },
      },
      pages: [createEmptyPage()],
      activePageIndex: 0,
      customTags: [],
      customInstruments: [],
      settings: {
        sixteenthStyle: 'sustained',
        showPatternNumbers: false,
        chordGridSubdiv: 8,
      },
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  class Store {
    constructor() {
      this.state = this.load() || createDefaultState();
      this.history = [];
      this.future = [];
      this.listeners = new Set();
      this._saveTimer = null;
    }

    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    notify(reason = 'change') {
      this.scheduleSave();
      this.listeners.forEach((fn) => fn(this.state, reason));
    }

    scheduleSave() {
      if (this._saveTimer) clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } catch (err) {
          console.warn('Unable to save chart to localStorage:', err);
        }
      }, 200);
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.pages) || parsed.pages.length === 0) return null;
        const defaults = createDefaultState();
        const mergedSettings = { ...defaults.settings, ...(parsed.settings || {}) };
        if (!parsed.version || parsed.version < 2) {
          mergedSettings.showPatternNumbers = false;
        }
        const mergedSong = { ...defaults.song, ...(parsed.song || {}) };
        if (!Array.isArray(mergedSong.lineup) || mergedSong.lineup.length === 0) {
          mergedSong.lineup = defaults.song.lineup;
        } else {
          mergedSong.lineup = mergedSong.lineup.map((item) =>
            item && item.id === 'bass' && item.label === 'Ba' ? { ...item, label: 'Bs' } : item
          );
        }
        if (mergedSong.defaultWholeRest === undefined) {
          mergedSong.defaultWholeRest = true;
        }
        if (!mergedSong.paperSize || !BandChart.PAPER_SIZES?.[mergedSong.paperSize]) {
          mergedSong.paperSize = 'A4';
        }
        mergedSong.gridConfig = {
          barsPerRow: null,
          rowBarsMap: {},
          globalWidthDelta: 0,
          globalHeightDelta: 0,
          barWidthDeltas: {},
          barHeightDeltas: {},
          ...(mergedSong.gridConfig || {}),
        };
        return {
          ...defaults,
          ...parsed,
          format: 'band-chart-project',
          version: 3,
          song: mergedSong,
          settings: mergedSettings,
          customTags: Array.isArray(parsed.customTags) ? parsed.customTags : [],
          customInstruments: Array.isArray(parsed.customInstruments) ? parsed.customInstruments : [],
          activePageIndex: Math.min(
            Math.max(0, Number(parsed.activePageIndex) || 0),
            parsed.pages.length - 1
          ),
        };
      } catch (err) {
        return null;
      }
    }

    snapshotForHistory() {
      return {
        song: deepClone(this.state.song),
        pages: deepClone(this.state.pages),
        activePageIndex: this.state.activePageIndex,
      };
    }

    pushHistory() {
      this.history.push(this.snapshotForHistory());
      if (this.history.length > 60) this.history.shift();
      this.future = [];
    }

    canUndo() {
      return this.history.length > 0;
    }

    canRedo() {
      return this.future.length > 0;
    }

    undo() {
      if (!this.canUndo()) return false;
      this.future.push(this.snapshotForHistory());
      const prev = this.history.pop();
      this.state.song = prev.song;
      this.state.pages = prev.pages;
      this.state.activePageIndex = Math.min(prev.activePageIndex, this.state.pages.length - 1);
      this.notify('undo');
      return true;
    }

    redo() {
      if (!this.canRedo()) return false;
      this.history.push(this.snapshotForHistory());
      const next = this.future.pop();
      this.state.song = next.song;
      this.state.pages = next.pages;
      this.state.activePageIndex = Math.min(next.activePageIndex, this.state.pages.length - 1);
      this.notify('redo');
      return true;
    }

    getActivePage() {
      return this.state.pages[this.state.activePageIndex] || this.state.pages[0];
    }

    setSongField(field, value, recordHistory = false) {
      if (recordHistory) this.pushHistory();
      this.state.song[field] = value;
      this.notify('song');
    }

    setSetting(field, value) {
      this.state.settings[field] = value;
      this.notify('settings');
    }

    setActivePage(index) {
      if (index < 0 || index >= this.state.pages.length) return;
      this.state.activePageIndex = index;
      this.notify('page');
    }

    addPage() {
      this.pushHistory();
      this.state.pages.push(createEmptyPage());
      this.state.activePageIndex = this.state.pages.length - 1;
      this.notify('page');
    }

    duplicateCurrentPage() {
      this.pushHistory();
      const current = deepClone(this.getActivePage());
      current.id = uid('page');
      current.elements = current.elements.map((el) => ({ ...el, id: uid('el') }));
      this.state.pages.splice(this.state.activePageIndex + 1, 0, current);
      this.state.activePageIndex += 1;
      this.notify('page');
    }

    deletePage(index) {
      if (this.state.pages.length <= 1) return false;
      this.pushHistory();
      this.state.pages.splice(index, 1);
      this.state.activePageIndex = Math.min(this.state.activePageIndex, this.state.pages.length - 1);
      this.notify('page');
      return true;
    }

    addElement(elementData, pageIndex = this.state.activePageIndex) {
      this.pushHistory();
      const page = this.state.pages[pageIndex];
      const el = { id: uid('el'), ...elementData };
      page.elements.push(el);
      this.notify('elements');
      return el;
    }

    updateElement(id, patch, recordHistory = true) {
      const page = this.getActivePage();
      const idx = page.elements.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      if (recordHistory) this.pushHistory();
      page.elements[idx] = { ...page.elements[idx], ...patch };
      this.notify('elements');
      return page.elements[idx];
    }

    removeElement(id) {
      const page = this.getActivePage();
      const idx = page.elements.findIndex((e) => e.id === id);
      if (idx === -1) return false;
      this.pushHistory();
      page.elements.splice(idx, 1);
      this.notify('elements');
      return true;
    }

    addElements(elementsData, pageIndex = this.state.activePageIndex) {
      if (!elementsData || elementsData.length === 0) return [];
      this.pushHistory();
      const page = this.state.pages[pageIndex];
      const created = elementsData.map((d) => ({ id: uid('el'), ...d }));
      page.elements.push(...created);
      this.notify('elements');
      return created;
    }

    updateElementsBatch(updates, recordHistory = true) {
      if (!updates || updates.length === 0) return;
      const page = this.getActivePage();
      const map = new Map(updates.map((u) => [u.id, u.patch]));
      let changed = false;
      if (recordHistory) this.pushHistory();
      for (let i = 0; i < page.elements.length; i++) {
        const patch = map.get(page.elements[i].id);
        if (patch) {
          page.elements[i] = { ...page.elements[i], ...patch };
          changed = true;
        }
      }
      if (changed) this.notify('elements');
    }

    removeElements(ids) {
      if (!ids || ids.length === 0) return false;
      const page = this.getActivePage();
      const idSet = new Set(ids);
      const hasAny = page.elements.some((e) => idSet.has(e.id));
      if (!hasAny) return false;
      this.pushHistory();
      page.elements = page.elements.filter((e) => !idSet.has(e.id));
      this.notify('elements');
      return true;
    }

    addStroke(stroke, pageIndex = this.state.activePageIndex) {
      this.pushHistory();
      const created = { id: uid('stk'), ...stroke };
      this.state.pages[pageIndex].strokes.push(created);
      this.notify('strokes');
      return created;
    }

    removeStrokesByIds(ids, pageIndex = this.state.activePageIndex) {
      if (!ids || ids.length === 0) return false;
      const page = this.state.pages[pageIndex];
      const idSet = new Set(ids);
      const before = page.strokes.length;
      if (!page.strokes.some((s) => idSet.has(s.id))) return false;
      this.pushHistory();
      page.strokes = page.strokes.filter((s) => !idSet.has(s.id));
      if (page.strokes.length !== before) {
        this.notify('strokes');
        return true;
      }
      return false;
    }

    clearPageHandwriting(pageIndex = this.state.activePageIndex) {
      const page = this.state.pages[pageIndex];
      if (!page.strokes.length) return;
      this.pushHistory();
      page.strokes = [];
      this.notify('strokes');
    }

    clearCurrentPageAll() {
      const page = this.getActivePage();
      if (!page.elements.length && !page.strokes.length) return;
      this.pushHistory();
      page.elements = [];
      page.strokes = [];
      this.notify('clear');
    }

    resetEntireChart() {
      this.pushHistory();
      const fresh = createDefaultState();
      this.state.song = fresh.song;
      this.state.pages = fresh.pages;
      this.state.activePageIndex = 0;
      this.notify('reset');
    }

    addCustomTag(tag) {
      const cleanLabel = (tag.label || '').trim();
      if (!cleanLabel) return null;
      const existing = this.state.customTags.find(
        (t) => t.label.toLowerCase() === cleanLabel.toLowerCase()
      );
      if (existing) {
        existing.color = tag.color || existing.color;
        existing.style = tag.style || existing.style;
        this.notify('customTags');
        return existing;
      }
      const item = {
        id: uid('tag'),
        label: cleanLabel,
        color: tag.color || '#111827',
        style: tag.style || 'outline',
      };
      this.state.customTags.push(item);
      this.notify('customTags');
      return item;
    }

    removeCustomTag(id) {
      this.state.customTags = this.state.customTags.filter((t) => t.id !== id);
      this.notify('customTags');
    }

    addCustomInstrument(inst) {
      const cleanLabel = (inst.label || '').trim();
      if (!cleanLabel) return null;
      const existing = this.state.customInstruments.find(
        (i) => i.label.toLowerCase() === cleanLabel.toLowerCase()
      );
      if (existing) {
        existing.color = inst.color || existing.color;
        this.notify('customInstruments');
        return existing;
      }
      const item = {
        id: uid('inst'),
        label: cleanLabel,
        color: inst.color || '#1d4ed8',
      };
      this.state.customInstruments.push(item);
      this.notify('customInstruments');
      return item;
    }

    removeCustomInstrument(id) {
      this.state.customInstruments = this.state.customInstruments.filter((i) => i.id !== id);
      this.notify('customInstruments');
    }

    setSongLineup(lineup) {
      this.pushHistory();
      this.state.song.lineup = deepClone(lineup);
      this.notify('lineup');
    }

    setPaperSizeWithReflow(nextPaperSize) {
      const targetPaper = BandChart.PAPER_SIZES && BandChart.PAPER_SIZES[nextPaperSize] ? nextPaperSize : 'A4';
      if (this.state.song.paperSize === targetPaper) return;
      const oldLayout = BandChart.computePageLayout(this.state.song);
      this.pushHistory();
      this.state.song.paperSize = targetPaper;
      const newLayout = BandChart.computePageLayout(this.state.song);
      this.remapBarsBetweenLayouts(oldLayout, newLayout);
      this.notify('grid');
    }

    remapBarsBetweenLayouts(oldLayout, newLayout) {
      for (const page of this.state.pages) {
        for (const el of page.elements || []) {
          if (el.y < BandChart.GRID.top - 36) continue;
          const idx = BandChart.findNearestBarIndexForCoords(oldLayout, el.x, el.y);
          const ob = oldLayout.bars[idx];
          const nb = newLayout.bars[idx] || newLayout.bars[newLayout.bars.length - 1];
          if (!ob || !nb) continue;

          const dy = el.y - ob.top;
          if (el.type === 'chord') {
            if (dy <= 24 && ob.width > 0) {
              const slot8 = Math.max(0, Math.min(7, Math.floor(((el.x - ob.left + 1) / ob.width) * 8)));
              el.x = Math.round((nb.left + 2 + slot8 * (nb.width / 8)) * 10) / 10;
              el.y = Math.round((nb.top + 12) * 10) / 10;
            } else {
              const rx = ob.width > 0 ? (el.x - ob.left) / ob.width : 0;
              el.x = Math.round((nb.left + rx * nb.width) * 10) / 10;
              el.y = Math.round((nb.top + dy) * 10) / 10;
            }
          } else if (el.type === 'section' || el.type === 'volta' || el.type === 'skip-bar') {
            const dx = Math.max(0, Math.min(Math.max(4, nb.width - 28), el.x - ob.left));
            el.x = Math.round((nb.left + dx) * 10) / 10;
            el.y = Math.round((nb.top + dy) * 10) / 10;
          } else if (el.type === 'instrument' || el.type === 'expression') {
            const dx = Math.max(2, Math.min(Math.max(6, nb.width - 24), el.x - ob.left));
            el.x = Math.round((nb.left + dx) * 10) / 10;
            el.y = Math.round((nb.top + dy) * 10) / 10;
          } else if (el.type === 'repeat') {
            if (Math.abs(el.x - ob.left) <= 10) el.x = nb.left;
            else if (Math.abs(el.x - ob.right) <= 10) el.x = nb.right;
            else {
              const rx = ob.width > 0 ? (el.x - ob.left) / ob.width : 0;
              el.x = Math.round((nb.left + rx * nb.width) * 10) / 10;
            }
            el.y = Math.round((nb.top + dy) * 10) / 10;
          } else {
            const rx = ob.width > 0 ? (el.x - ob.left) / ob.width : 0;
            el.x = Math.round((nb.left + rx * nb.width) * 10) / 10;
            if (dy >= 0 && ob.height > 0 && el.type !== 'modulation') {
              const ry = dy / ob.height;
              el.y = Math.round((nb.top + Math.min(nb.height - 6, Math.max(6, ry * nb.height))) * 10) / 10;
            } else {
              el.y = Math.round((nb.top + dy) * 10) / 10;
            }
          }
        }
        for (const stk of page.strokes || []) {
          if (!Array.isArray(stk.points) || stk.points.length === 0) continue;
          const anchorPt = stk.points[0];
          if (anchorPt.y < BandChart.GRID.top - 36) continue;
          const idx = BandChart.findNearestBarIndexForCoords(oldLayout, anchorPt.x, anchorPt.y);
          const ob = oldLayout.bars[idx];
          const nb = newLayout.bars[idx] || newLayout.bars[newLayout.bars.length - 1];
          if (!ob || !nb) continue;
          const dx = nb.left - ob.left;
          const dy = nb.top - ob.top;
          for (const pt of stk.points) {
            pt.x = Math.round((pt.x + dx) * 10) / 10;
            pt.y = Math.round((pt.y + dy) * 10) / 10;
          }
        }
      }
    }

    shiftBarsFromIndex(startBarIdx, deltaBars) {
      if (!deltaBars) return;
      const layout = BandChart.computePageLayout(this.state.song);
      const total = layout.bars.length;
      if (startBarIdx < 0 || startBarIdx >= total) return;
      this.pushHistory();
      const page = this.getActivePage();
      const removeStart = deltaBars < 0 ? startBarIdx : -1;
      const removeEnd = deltaBars < 0 ? startBarIdx + Math.abs(deltaBars) - 1 : -1;

      const nextElements = [];
      for (const el of page.elements || []) {
        if (el.y < BandChart.GRID.top - 34) {
          nextElements.push(el);
          continue;
        }
        const idx = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
        if (idx === null || idx < startBarIdx) {
          nextElements.push(el);
          continue;
        }
        if (deltaBars < 0 && idx >= removeStart && idx <= removeEnd) {
          continue;
        }
        const newIdx = idx + deltaBars;
        if (newIdx < 0 || newIdx >= total) continue;
        const ob = layout.bars[idx];
        const nb = layout.bars[newIdx];
        if (!ob || !nb) continue;
        const rx = ob.width > 0 ? (el.x - ob.left) / ob.width : 0;
        const dy = el.y - ob.top;
        nextElements.push({
          ...el,
          x: Math.round((nb.left + rx * nb.width) * 10) / 10,
          y: Math.round((nb.top + dy) * 10) / 10,
        });
      }
      page.elements = nextElements;
      this.notify('elements');
    }

    updateGridConfigWithReflow(updater) {
      const oldLayout = BandChart.computePageLayout(this.state.song);
      this.pushHistory();
      const prevCfg = this.state.song.gridConfig || {
        barsPerRow: null,
        rowBarsMap: {},
        globalWidthDelta: 0,
        globalHeightDelta: 0,
        barWidthDeltas: {},
        barHeightDeltas: {},
      };
      const nextCfg = updater(deepClone(prevCfg));
      this.state.song.gridConfig = nextCfg;
      const newLayout = BandChart.computePageLayout(this.state.song);
      this.remapBarsBetweenLayouts(oldLayout, newLayout);
      this.notify('grid');
    }

    exportJSON() {
      return JSON.stringify(
        {
          ...this.state,
          format: 'band-chart-project',
          exportedAt: new Date().toISOString(),
        },
        null,
        2
      );
    }

    importJSON(jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.pages) || parsed.pages.length === 0) {
        throw new Error('無效的團譜專案檔案格式');
      }
      this.pushHistory();
      const defaults = createDefaultState();
      const mergedSong = { ...defaults.song, ...(parsed.song || {}) };
      if (!Array.isArray(mergedSong.lineup) || mergedSong.lineup.length === 0) {
        mergedSong.lineup = defaults.song.lineup;
      }
      mergedSong.gridConfig = {
        barsPerRow: null,
        rowBarsMap: {},
        globalWidthDelta: 0,
        globalHeightDelta: 0,
        barWidthDeltas: {},
        barHeightDeltas: {},
        ...(mergedSong.gridConfig || {}),
      };
      this.state = {
        ...defaults,
        ...parsed,
        format: 'band-chart-project',
        version: 3,
        song: mergedSong,
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        customTags: Array.isArray(parsed.customTags)
          ? parsed.customTags
          : this.state.customTags,
        customInstruments: Array.isArray(parsed.customInstruments)
          ? parsed.customInstruments
          : this.state.customInstruments,
        activePageIndex: 0,
      };
      this.notify('import');
    }
  }

  BandChart.Store = Store;
  BandChart.uid = uid;
})(window);
