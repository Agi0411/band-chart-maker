(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  document.addEventListener('DOMContentLoaded', () => {
    const IS_IPAD = Boolean(BandChart.IS_IPAD);
    const store = new BandChart.Store();
    const dummyCanvas = document.createElement('canvas');
    const handwriting = new BandChart.Handwriting.HandwritingController(dummyCanvas, store);
    const audio =
      !IS_IPAD && BandChart.Audio
        ? new BandChart.Audio.AudioEngine()
        : {
            isPlaying: false,
            ensureContext: () => null,
            stop: () => {},
            setDrumKitMode: () => {},
            playPage: async () => {},
            playDrum: () => {},
            previewDrumPattern: () => {},
            previewMelodyPattern: () => {},
            previewChordRhythmPattern: () => {},
            auditionJianpu: () => {},
          };
    const normInstKind = (label) =>
      (BandChart.normalizeInstrumentKind || BandChart.Audio?.normalizeInstrumentKind)?.(label) || null;
    const cloud = new BandChart.Cloud.GoogleDriveBackup();

    const sheetMount = document.getElementById('sheet-mount');
    let editor = null;

    // UI State
    let activeSidebarTab = 'tags';
    let activeInstCueMode = 'in';
    let armedKey = null;
    let customTagColor = BandChart.TAG_COLORS[0];
    let customInstColor = BandChart.TAG_COLORS[2];
    let tapTimes = [];

    // DOM References
    const topTitle = document.getElementById('top-title');
    const topKeySelect = document.getElementById('top-key-select');
    const topKeyCustom = document.getElementById('top-key-custom');
    const topTempo = document.getElementById('top-tempo');
    const btnTapTempo = document.getElementById('btn-tap-tempo');

    const btnPlayPreview = document.getElementById('btn-play-preview');
    const selPreviewInst = document.getElementById('sel-preview-inst');
    const chkPreviewDrums = document.getElementById('chk-preview-drums');
    const selDrumKit = document.getElementById('sel-drum-kit');
    const chkMetronome = document.getElementById('chk-metronome');
    const btnPlayStart = document.getElementById('btn-play-start');
    const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
    const sidebarEl = document.querySelector('.sidebar');

    const btnUndo = document.getElementById('btn-undo');
    const btnRedo = document.getElementById('btn-redo');
    const chkInnerGrid = document.getElementById('chk-inner-grid');
    const btnGridSizeShortcut = document.getElementById('btn-grid-size-shortcut');
    const selPaperSize = document.getElementById('sel-paper-size');
    const projectPaperSize = document.getElementById('project-paper-size');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const zoomLabel = document.getElementById('zoom-label');

    const btnProjectSettings = document.getElementById('btn-project-settings');
    const btnOpenProjectFromTab = document.getElementById('btn-open-project-from-tab');
    const btnExportJson = document.getElementById('btn-export-json');
    const btnImportJson = document.getElementById('btn-import-json');
    const fileImportJson = document.getElementById('file-import-json');
    const btnExportPng = document.getElementById('btn-export-png');
    const btnExportGoodnotesPdf = document.getElementById('btn-export-goodnotes-pdf');
    const btnOpenExport = document.getElementById('btn-open-export');
    const btnPrintPdf = document.getElementById('btn-print-pdf');

    const modeButtons = document.querySelectorAll('.mode-btn');
    const musescoreToolbar = document.getElementById('musescore-toolbar');
    const msCursorBadge = document.getElementById('ms-cursor-badge');
    const msTargetSwitch = document.getElementById('ms-target-switch');
    const msDurationGroup = document.getElementById('ms-duration-group');
    const msBtnDot = document.getElementById('ms-btn-dot');
    const msBtnRest = document.getElementById('ms-btn-rest');
    const msBtnFlat = document.getElementById('ms-btn-flat');
    const msBtnNat = document.getElementById('ms-btn-nat');
    const msBtnSharp = document.getElementById('ms-btn-sharp');
    const msBtnQ = document.getElementById('ms-btn-q');
    const msBtnW = document.getElementById('ms-btn-w');
    const msBtnStepPrev = document.getElementById('ms-btn-step-prev');
    const msBtnStepNext = document.getElementById('ms-btn-step-next');
    const msBtnRowBreak = document.getElementById('ms-btn-row-break');
    const btnBarRowBreak = document.getElementById('btn-bar-row-break');
    const msBtnInsertBar = document.getElementById('ms-btn-insert-bar');
    const msBtnDeleteBar = document.getElementById('ms-btn-delete-bar');
    const msBtnClearBar = document.getElementById('ms-btn-clear-bar');
    const msBtnExit = document.getElementById('ms-btn-exit');
    const handwritingOptions = document.getElementById('handwriting-options');
    const penColorsEl = document.getElementById('pen-colors');
    const penWidthEl = document.getElementById('pen-width');
    const btnClearStrokes = document.getElementById('btn-clear-strokes');
    const chkHwPencilOnly = document.getElementById('chk-hw-pencil-only');
    const chkHwAutoRecognize = document.getElementById('chk-hw-auto-recognize');
    const btnHwRecognizeNow = document.getElementById('btn-hw-recognize-now');
    const chordSubdivSwitch = document.getElementById('chord-subdiv-switch');

    const placingBanner = document.getElementById('placing-banner');
    const placingLabel = document.getElementById('placing-label');
    const btnCancelPlace = document.getElementById('btn-cancel-place');

    const inspectorPanel = document.getElementById('inspector-panel');
    const inspTitle = document.getElementById('insp-title');
    const inspTextWrap = document.getElementById('insp-text-wrap');
    const inspText = document.getElementById('insp-text');
    const inspVoltaSpanWrap = document.getElementById('insp-volta-span-wrap');
    const inspVoltaSpan = document.getElementById('insp-volta-span');
    const inspAlignWrap = document.getElementById('insp-align-wrap');
    const btnAlignY = document.getElementById('btn-align-y');
    const btnAlignX = document.getElementById('btn-align-x');
    const btnDistX = document.getElementById('btn-dist-x');
    const inspColors = document.getElementById('insp-colors');
    const inspScaleWrap = document.getElementById('insp-scale-wrap');
    const btnScaleDown = document.getElementById('btn-scale-down');
    const btnScaleUp = document.getElementById('btn-scale-up');
    const inspScalesWrap = document.getElementById('insp-scales-wrap');
    const inspScalesInputs = document.getElementById('insp-scales-inputs');
    const btnClearScales = document.getElementById('btn-clear-scales');
    const btnToggleTagStyle = document.getElementById('btn-toggle-tag-style');

    const selChordNotation = document.getElementById('sel-chord-notation');
    const chordsDiatonicGrid = document.getElementById('chords-diatonic-grid');
    const chordsCommon7Grid = document.getElementById('chords-common7-grid');
    const chordsSlashGrid = document.getElementById('chords-slash-grid');
    const chordsBorrowedGrid = document.getElementById('chords-borrowed-grid');
    const cbAcc = document.getElementById('cb-acc');
    const cbRoot = document.getElementById('cb-root');
    const cbQual = document.getElementById('cb-qual');
    const cbBass = document.getElementById('cb-bass');
    const cbPreview = document.getElementById('cb-preview');
    const btnPlaceCustomChord = document.getElementById('btn-place-custom-chord');
    const jpAcc = document.getElementById('jp-acc');
    const jpOct = document.getElementById('jp-oct');
    const jianpuGrid = document.getElementById('jianpu-grid');

    let lastInspectedScaleId = null;
    const btnSaveAsCustomTag = document.getElementById('btn-save-as-custom-tag');
    const btnDuplicateEl = document.getElementById('btn-duplicate-el');
    const btnDeleteEl = document.getElementById('btn-delete-el');
    const idleTip = document.getElementById('idle-tip');

    const barSelectPanel = document.getElementById('bar-select-panel');
    const barRangeLabel = document.getElementById('bar-range-label');
    const barRangeStartInput = document.getElementById('bar-range-start');
    const barRangeEndInput = document.getElementById('bar-range-end');
    const btnCopyBars = document.getElementById('btn-copy-bars');
    const barPasteTargetInput = document.getElementById('bar-paste-target');
    const btnPasteBars = document.getElementById('btn-paste-bars');
    const btnArmPasteBars = document.getElementById('btn-arm-paste-bars');
    const selGridScope = document.getElementById('sel-grid-scope');
    const btnGridWDec = document.getElementById('btn-grid-w-dec');
    const gridWVal = document.getElementById('grid-w-val');
    const btnGridWInc = document.getElementById('btn-grid-w-inc');
    const btnGridHDec = document.getElementById('btn-grid-h-dec');
    const gridHVal = document.getElementById('grid-h-val');
    const btnGridHInc = document.getElementById('btn-grid-h-inc');
    const btnGridReset = document.getElementById('btn-grid-reset');
    const btnClearBarSel = document.getElementById('btn-clear-bar-sel');

    const sidebarTabs = document.querySelectorAll('.stab');
    const paletteSections = document.querySelectorAll('.palette-section');

    const presetTagsGrid = document.getElementById('preset-tags-grid');
    const expressionTagsGrid = document.getElementById('expression-tags-grid');
    const customTagsGrid = document.getElementById('custom-tags-grid');
    const formAddCustomTag = document.getElementById('form-add-custom-tag');
    const inputCustomTag = document.getElementById('input-custom-tag');
    const customTagColorsEl = document.getElementById('custom-tag-colors');
    const customTagStyleEl = document.getElementById('custom-tag-style');

    const restsGrid = document.getElementById('rests-grid');
    const rhythmDotsGrid = document.getElementById('rhythm-dots-grid');
    const accidentalsGrid = document.getElementById('accidentals-grid');
    const sixteenthGrid = document.getElementById('sixteenth-grid');
    const selSixteenthStyle = document.getElementById('sel-sixteenth-style');
    const chkPatternNumbers = document.getElementById('chk-pattern-numbers');

    const timesigGrid = document.getElementById('timesig-grid');
    const formCustomTimesig = document.getElementById('form-custom-timesig');
    const tsNum = document.getElementById('ts-num');
    const tsDen = document.getElementById('ts-den');
    const repeatsGrid = document.getElementById('repeats-grid');
    const modKeySelect = document.getElementById('mod-key-select');
    const modKeyCustom = document.getElementById('mod-key-custom');
    const btnPlaceMod = document.getElementById('btn-place-mod');
    const modQuickGrid = document.getElementById('mod-quick-grid');

    const bandCuesGrid = document.getElementById('band-cues-grid');
    const instCueModeEl = document.getElementById('inst-cue-mode');
    const presetInstrumentsGrid = document.getElementById('preset-instruments-grid');
    const drumTechGrid = document.getElementById('drum-tech-grid');
    const customInstrumentsGrid = document.getElementById('custom-instruments-grid');
    const formAddInstrument = document.getElementById('form-add-instrument');
    const inputCustomInstrument = document.getElementById('input-custom-instrument');
    const customInstColorsEl = document.getElementById('custom-inst-colors');

    const pageTabsEl = document.getElementById('page-tabs');
    const btnAddPage = document.getElementById('btn-add-page');
    const btnDupPage = document.getElementById('btn-dup-page');
    const btnDelPage = document.getElementById('btn-del-page');
    const btnClearPage = document.getElementById('btn-clear-page');

    const contextMenuEl = document.getElementById('context-menu');
    const modalDrum = document.getElementById('modal-drum');
    const drumGridWrap = document.getElementById('drum-grid-wrap');
    const chkDrumCueText = document.getElementById('chk-drum-cue-text');
    const inputDrumCueText = document.getElementById('input-drum-cue-text');
    const btnPreviewDrumModal = document.getElementById('btn-preview-drum-modal');
    const btnSaveDrum = document.getElementById('btn-save-drum');
    const btnCancelDrum = document.getElementById('btn-cancel-drum');
    const btnCloseDrum = document.getElementById('btn-close-drum');

    const modalMelody = document.getElementById('modal-melody');
    const melodyModalTitle = document.getElementById('melody-modal-title');
    const melodyModeSwitch = document.getElementById('melody-mode-switch');
    const melodyLinePresets = document.getElementById('melody-line-presets');
    const melodyChordPresets = document.getElementById('melody-chord-presets');
    const melodyGridWrap = document.getElementById('melody-grid-wrap');
    const melodyFooterHint = document.getElementById('melody-footer-hint');
    const btnPreviewMelodyModal = document.getElementById('btn-preview-melody-modal');
    const btnSaveMelody = document.getElementById('btn-save-melody');
    const btnCancelMelody = document.getElementById('btn-cancel-melody');
    const btnCloseMelody = document.getElementById('btn-close-melody');

    const modalBarHub = document.getElementById('modal-bar-hub');
    const barHubTitle = document.getElementById('bar-hub-title');
    const btnBarHubCopy = document.getElementById('btn-bar-hub-copy');
    const btnBarHubPaste = document.getElementById('btn-bar-hub-paste');
    const btnBarHubPreview = document.getElementById('btn-bar-hub-preview');
    const btnBarHubStart = document.getElementById('btn-bar-hub-start');
    const btnCloseBarHub = document.getElementById('btn-close-bar-hub');
    const btnDoneBarHub = document.getElementById('btn-done-bar-hub');
    const btnHubWDec = document.getElementById('btn-hub-w-dec');
    const hubWVal = document.getElementById('hub-w-val');
    const btnHubWInc = document.getElementById('btn-hub-w-inc');
    const btnHubHDec = document.getElementById('btn-hub-h-dec');
    const hubHVal = document.getElementById('hub-h-val');
    const btnHubHInc = document.getElementById('btn-hub-h-inc');
    const btnBarHubChordRhythm = document.getElementById('btn-bar-hub-chord-rhythm');
    const barHubChordRhythmSummary = document.getElementById('bar-hub-chord-rhythm-summary');
    const btnBarHubBandIn = document.getElementById('btn-bar-hub-band-in');
    const btnBarHubBandOut = document.getElementById('btn-bar-hub-band-out');
    const barHubInstList = document.getElementById('bar-hub-inst-list');

    const modalChordRhythm = document.getElementById('modal-chord-rhythm');
    const chordRhythmTitle = document.getElementById('chord-rhythm-title');
    const btnCloseChordRhythm = document.getElementById('btn-close-chord-rhythm');
    const crChordInputs = Array.from({ length: 8 }, (_, idx) => document.getElementById(`cr-chord-${idx}`));
    const chordRhythmGridWrap = document.getElementById('chord-rhythm-grid-wrap');
    const btnPreviewChordRhythm = document.getElementById('btn-preview-chord-rhythm');
    const btnCancelChordRhythm = document.getElementById('btn-cancel-chord-rhythm');
    const btnSaveChordRhythm = document.getElementById('btn-save-chord-rhythm');

    const modalProject = document.getElementById('modal-project-settings');
    const projectLineupGrid = document.getElementById('project-lineup-grid');
    const chkDefaultWholeRest = document.getElementById('chk-default-whole-rest');
    const btnSaveProject = document.getElementById('btn-save-project');
    const btnCancelProject = document.getElementById('btn-cancel-project');
    const btnCloseProject = document.getElementById('btn-close-project');

    const modalExport = document.getElementById('modal-export');
    const btnCloseExport = document.getElementById('btn-close-export');
    const btnDoneExport = document.getElementById('btn-done-export');
    const expBtnProject = document.getElementById('exp-btn-project');
    const expBtnPdf = document.getElementById('exp-btn-pdf');
    const expBtnPrint = document.getElementById('exp-btn-print');
    const expBtnPng = document.getElementById('exp-btn-png');
    const gdriveStatusBadge = document.getElementById('gdrive-status-badge');
    const inputGdriveClientId = document.getElementById('input-gdrive-client-id');
    const gdriveOriginHint = document.getElementById('gdrive-origin-hint');
    const btnGdriveConnect = document.getElementById('btn-gdrive-connect');
    const btnGdriveDisconnect = document.getElementById('btn-gdrive-disconnect');
    const chkCloudProject = document.getElementById('chk-cloud-project');
    const chkCloudPdf = document.getElementById('chk-cloud-pdf');
    const chkCloudPng = document.getElementById('chk-cloud-png');
    const btnGdriveBackup = document.getElementById('btn-gdrive-backup');
    const gdriveLog = document.getElementById('gdrive-log');

    const rightPanelEl = document.getElementById('right-panel');
    const rightPanelTitle = document.getElementById('right-panel-title');
    const rightPanelBody = document.getElementById('right-panel-body');
    const btnToggleRightPanel = document.getElementById('btn-toggle-right-panel');
    const btnExpandRightRail = document.getElementById('btn-expand-right-rail');
    const btnToggleRightTop = document.getElementById('btn-toggle-right-top');

    const bottomDockEl = document.getElementById('bottom-dock');
    const bottomDockTitle = document.getElementById('bottom-dock-title');
    const bottomDockSubtitle = document.getElementById('bottom-dock-subtitle');
    const bottomDockToolbar = document.getElementById('bottom-dock-toolbar');
    const bottomDockBody = document.getElementById('bottom-dock-body');
    const btnToggleBottomDock = document.getElementById('btn-toggle-bottom-dock');
    const btnToggleBottomTop = document.getElementById('btn-toggle-bottom-top');
    const modalDrumKitSwitch = document.getElementById('modal-drum-kit-switch');
    const projectDrumKitSwitch = document.getElementById('project-drum-kit-switch');
    const resizerLeft = document.getElementById('resizer-left');
    const resizerRight = document.getElementById('resizer-right');
    const resizerBottom = document.getElementById('resizer-bottom');

    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    let rightPanelCollapsed = false;
    let bottomDockCollapsed = false;
    let projectDraftDrumSoundMode = 'electronic';
    let dockReturnBarIdx = null;
    let dockDrumTargetId = null;
    let dockDrumSplit32 = new Array(16).fill(false);
    let dockDrumCueEditedManually = false;
    let dockMelodyTargetId = null;
    let dockMelodyOctShift = 0;
    let dockMelodyActiveStep = 0;
    let modalMelodyOctShift = 0;
    let modalMelodyActiveStep = 0;
    let dockMelodySplit32 = new Array(16).fill(false);
    let dockMelodyCompSplit32 = new Array(16).fill(false);
    let dockChordBarIdx = null;
    let dockChordSplit32 = new Array(16).fill(false);
    let dockSelectedChordSlot = 0;
    let bottomDockRenderKey = '';

    let editingDrumTargetId = null;
    let drumReturnBarIdx = null;
    let draftDrumPattern = {};
    let draftDrumSplit32 = new Array(16).fill(false);

    let editingMelodyTargetId = null;
    let melodyReturnBarIdx = null;
    let draftMelodyMode = 'melody'; // 'chord' | 'melody'
    let draftMelodyPattern = new Array(32).fill(null);
    let draftMelodySplit32 = new Array(16).fill(false);
    let draftChordCompPattern = new Array(32).fill(false);
    let draftChordCompSplit32 = new Array(16).fill(false);

    let activeBarHubIdx = null;
    let barClipboard = null;
    let editingChordRhythmBarIdx = null;
    let chordRhythmReturnBarIdx = null;
    let draftDrumCueEditedManually = false;
    let draftChordRhythm = new Array(32).fill(false);
    let draftChordSplit32 = new Array(16).fill(false);

    function createDefaultSplit32() {
      return new Array(16).fill(false);
    }

    function normalizeTo32(arr, fillVal) {
      const out = new Array(32).fill(fillVal);
      if (!Array.isArray(arr)) return out;
      if (arr.length >= 32) {
        for (let i = 0; i < 32; i++) out[i] = arr[i];
      } else {
        for (let i = 0; i < Math.min(16, arr.length); i++) out[i * 2] = arr[i];
      }
      return out;
    }

    function deriveSplit32FromPattern(arr) {
      const split = createDefaultSplit32();
      if (!Array.isArray(arr) || arr.length < 32) return split;
      for (let s = 0; s < 16; s++) {
        if (arr[s * 2 + 1]) split[s] = true;
      }
      return split;
    }

    function renderSeqHeaderRow(rowTitle, split32) {
      let html = `<div class="seq-header-row"><span class="seq-row-label">${escapeHTML(rowTitle)}</span><div class="seq-slots">`;
      for (let s = 0; s < 16; s++) {
        const beatLabel = s % 4 === 0 ? `${Math.floor(s / 4) + 1}` : ['e', '&', 'a'][s % 4 - 1];
        const isSplit = Boolean(split32[s]);
        html += `<div class="seq-slot ${isSplit ? 'is-split' : ''}">`;
        html += `<button type="button" class="seq-step-btn ${s % 4 === 0 ? 'is-beat-head' : ''} ${isSplit ? 'is-split' : ''}" data-slot="${s}" title="點擊切換 16 分／32 分音符">${isSplit ? `${beatLabel}·32` : beatLabel}</button>`;
        html += '</div>';
      }
      html += '</div></div>';
      return html;
    }

    function createEmptyDrumPattern() {
      const p = {};
      BandChart.DRUM_KIT_PIECES.forEach((piece) => {
        p[piece.id] = new Array(32).fill(false);
      });
      return p;
    }

    function applyDrumPreset(presetName) {
      const p = createEmptyDrumPattern();
      if (presetName === 'rock') {
        [0, 8].forEach((s) => (p.kick[s * 2] = true));
        [4, 12].forEach((s) => (p.snare[s * 2] = true));
        [0, 2, 4, 6, 8, 10, 12, 14].forEach((s) => (p.hihatClosed[s * 2] = true));
        p.crashL[0] = true;
      } else if (presetName === 'worship') {
        [0, 6, 8, 10].forEach((s) => (p.kick[s * 2] = true));
        [4, 12].forEach((s) => (p.snare[s * 2] = true));
        for (let s = 0; s < 16; s++) p.hihatClosed[s * 2] = true;
        p.hihatClosed[14 * 2] = false;
        p.hihatOpen[14 * 2] = true;
        p.crashL[0] = true;
        p.crashR[8 * 2] = true;
      } else if (presetName === 'crossstick') {
        [0, 6, 8].forEach((s) => (p.kick[s * 2] = true));
        [4, 12].forEach((s) => (p.crossstick[s * 2] = true));
        [0, 2, 4, 6, 8, 10, 12, 14].forEach((s) => (p.hihatClosed[s * 2] = true));
      } else if (presetName === 'four') {
        [0, 4, 8, 12].forEach((s) => (p.kick[s * 2] = true));
        [4, 12].forEach((s) => {
          p.snare[s * 2] = true;
          p.clap[s * 2] = true;
        });
        [2, 6, 10, 14].forEach((s) => (p.hihatOpen[s * 2] = true));
      } else if (presetName === 'fill') {
        [0, 1, 2, 3].forEach((s) => (p.snare[s * 2] = true));
        [4, 5, 6, 7].forEach((s) => (p.tom1[s * 2] = true));
        [8, 9, 10, 11].forEach((s) => (p.tom2[s * 2] = true));
        [12, 13, 14].forEach((s) => (p.floorTom[s * 2] = true));
        p.crashL[15 * 2] = true;
        p.crashR[15 * 2] = true;
        p.kick[15 * 2] = true;
      }
      return p;
    }

    function buildDrumGridHTML(pattern, split32) {
      let html = '<div class="seq-grid">' + renderSeqHeaderRow('鼓組部位', split32);
      BandChart.DRUM_KIT_PIECES.forEach((piece) => {
        const rowArr = pattern[piece.id] || [];
        html += `<div class="seq-row"><span class="seq-row-label" title="${escapeHTML(piece.label)}">${escapeHTML(piece.label)}</span><div class="seq-slots">`;
        for (let s = 0; s < 16; s++) {
          const isSplit = Boolean(split32[s]);
          const altBeat = Math.floor(s / 4) % 2 === 1 ? 'is-alt-beat' : '';
          html += `<div class="seq-slot ${isSplit ? 'is-split' : ''}">`;
          const step0 = s * 2;
          html += `<button type="button" class="seq-cell ${altBeat} ${rowArr[step0] ? 'is-on-drum' : ''}" data-piece="${piece.id}" data-step="${step0}"></button>`;
          if (isSplit) {
            const step1 = s * 2 + 1;
            html += `<button type="button" class="seq-cell ${altBeat} ${rowArr[step1] ? 'is-on-drum' : ''}" data-piece="${piece.id}" data-step="${step1}"></button>`;
          }
          html += '</div>';
        }
        html += '</div></div>';
      });
      html += '</div>';
      return html;
    }

    function buildSingleTrackGridHTML(headerTitle, rowLabel, patternBool, split32) {
      let html = '<div class="seq-grid">' + renderSeqHeaderRow(headerTitle, split32);
      html += `<div class="seq-row"><span class="seq-row-label">${escapeHTML(rowLabel)}</span><div class="seq-slots">`;
      for (let s = 0; s < 16; s++) {
        const isSplit = Boolean(split32[s]);
        const altBeat = Math.floor(s / 4) % 2 === 1 ? 'is-alt-beat' : '';
        html += `<div class="seq-slot ${isSplit ? 'is-split' : ''}">`;
        const step0 = s * 2;
        html += `<button type="button" class="seq-cell ${altBeat} ${patternBool[step0] ? 'is-on' : ''}" data-step="${step0}"></button>`;
        if (isSplit) {
          const step1 = s * 2 + 1;
          html += `<button type="button" class="seq-cell ${altBeat} ${patternBool[step1] ? 'is-on' : ''}" data-step="${step1}"></button>`;
        }
        html += '</div>';
      }
      html += '</div></div></div>';
      return html;
    }

    function formatOctavePositionLabel(octShift) {
      if (octShift <= -2) return '超低音把位 (1.. ~ 7..)';
      if (octShift === -1) return '低音把位 (1. ~ 7.)';
      if (octShift === 1) return "高音把位 (1' ~ 7')";
      if (octShift >= 2) return "超高音把位 (1'' ~ 7'')";
      return '中音把位 (1 ~ 7)';
    }

    function buildMelodyPositionKeyboardHTML(patternNotes, octShift = 0, activeStep = 0) {
      const keys = BandChart.MELODY_OCTAVE_KEYS || [];
      const curNote = patternNotes[activeStep] || '';
      const activeBeatNum = Math.floor(activeStep / 8) + 1;
      const whiteOffsets = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6 };
      const blackLeftPct = { '#1': 14.285, '#2': 28.57, '#4': 57.14, '#5': 71.428, '#6': 85.714 };

      const whites = keys
        .filter((k) => !k.black)
        .map((k) => {
          const tok = BandChart.formatJianpuAtOctave(k.deg, octShift);
          const isCur = curNote === tok;
          return `<button type="button" class="piano-key piano-white ${isCur ? 'is-active' : ''}" data-key-note="${escapeHTML(tok)}" title="輸入 ${escapeHTML(tok)} 到目前拍點"><span>${escapeHTML(tok)}</span></button>`;
        })
        .join('');

      const blacks = keys
        .filter((k) => k.black)
        .map((k) => {
          const tok = BandChart.formatJianpuAtOctave(k.deg, octShift);
          const isCur = curNote === tok;
          const left = blackLeftPct[k.deg] || 14;
          return `<button type="button" class="piano-key piano-black ${isCur ? 'is-active' : ''}" data-key-note="${escapeHTML(tok)}" style="left:${left}%" title="黑鍵 ${escapeHTML(tok)} (${escapeHTML(BandChart.formatJianpuAtOctave(k.enh, octShift))})"><span>${escapeHTML(tok)}</span></button>`;
        })
        .join('');

      return `
        <div class="melody-pos-bar">
          <div class="melody-pos-ctrl">
            <button type="button" class="btn btn-xs mel-pos-dec" ${octShift <= -2 ? 'disabled' : ''} title="降低一個八度把位">− 降把位</button>
            <span class="melody-pos-badge">${escapeHTML(formatOctavePositionLabel(octShift))}</span>
            <button type="button" class="btn btn-xs mel-pos-inc" ${octShift >= 2 ? 'disabled' : ''} title="升高一個八度把位">+ 升把位</button>
          </div>
          <div class="melody-pos-actions">
            <span class="badge-muted">目前游標：第 ${activeBeatNum} 拍</span>
            <button type="button" class="btn btn-xs piano-key" data-key-note="-">— 延音</button>
            <button type="button" class="btn btn-xs piano-key" data-key-note="0">0 休止</button>
          </div>
        </div>
        <div class="piano-pos-board" aria-label="單把位鍵盤（含黑鍵）">
          <div class="piano-whites-row">${whites}</div>
          ${blacks}
        </div>
      `;
    }

    function buildMelodyNotesGridHTML(patternNotes, split32, octShift = 0, activeStep = 0) {
      const octKeysDesc = [...(BandChart.MELODY_OCTAVE_KEYS || [])].reverse();
      const rows = octKeysDesc.map((k) => ({
        token: BandChart.formatJianpuAtOctave(k.deg, octShift),
        isBlack: k.black,
        enh: k.black ? BandChart.formatJianpuAtOctave(k.enh, octShift) : '',
      }));
      rows.push({ token: '-', isBlack: false, enh: '' });
      rows.push({ token: '0', isBlack: false, enh: '' });

      let html = buildMelodyPositionKeyboardHTML(patternNotes, octShift, activeStep);
      html += '<div class="seq-grid">' + renderSeqHeaderRow('把位音高', split32);
      rows.forEach((row) => {
        const noteToken = row.token;
        const displayLabel =
          noteToken === '-'
            ? '— (延音)'
            : noteToken === '0'
            ? '0 (休止)'
            : row.isBlack
            ? `${noteToken} (${row.enh})`
            : noteToken;
        html += `<div class="seq-row ${row.isBlack ? 'is-black-key-row' : ''}"><span class="seq-row-label">${escapeHTML(displayLabel)}</span><div class="seq-slots">`;
        for (let s = 0; s < 16; s++) {
          const isSplit = Boolean(split32[s]);
          const altBeat = Math.floor(s / 4) % 2 === 1 ? 'is-alt-beat' : '';
          html += `<div class="seq-slot ${isSplit ? 'is-split' : ''}">`;
          const step0 = s * 2;
          const isCursor0 = activeStep === step0 ? 'is-cursor' : '';
          html += `<button type="button" class="seq-cell ${altBeat} ${isCursor0} ${patternNotes[step0] === noteToken ? 'is-on' : ''}" data-note="${escapeHTML(noteToken)}" data-step="${step0}"></button>`;
          if (isSplit) {
            const step1 = s * 2 + 1;
            const isCursor1 = activeStep === step1 ? 'is-cursor' : '';
            html += `<button type="button" class="seq-cell ${altBeat} ${isCursor1} ${patternNotes[step1] === noteToken ? 'is-on' : ''}" data-note="${escapeHTML(noteToken)}" data-step="${step1}"></button>`;
          }
          html += '</div>';
        }
        html += '</div></div>';
      });
      html += '</div>';
      return html;
    }

    function renderDrumSequencer() {
      drumGridWrap.innerHTML = buildDrumGridHTML(draftDrumPattern, draftDrumSplit32);
    }

    function extractDrumHitBeats(arr) {
      if (!Array.isArray(arr)) return [];
      const labels = [];
      for (let i = 0; i < arr.length; i++) {
        if (!arr[i]) continue;
        const step16 = arr.length >= 32 ? Math.floor(i / 2) : i;
        const beatNum = Math.floor(step16 / 4) + 1;
        const sub = step16 % 4;
        const tok = sub === 0 ? `${beatNum}` : sub === 2 ? `${beatNum}&` : `${beatNum}${['e', '&', 'a'][sub - 1]}`;
        if (!labels.includes(tok)) labels.push(tok);
      }
      return labels;
    }

    function formatDrumCueLabel(pattern) {
      if (!pattern) return 'Dr';
      const stickBeats = extractDrumHitBeats(pattern.crossstick);
      if (stickBeats.length > 0) return `Dr : Stick ${stickBeats.join(',')}`;
      const snareBeats = extractDrumHitBeats(pattern.snare);
      if (snareBeats.length > 0) return `Dr : Snare ${snareBeats.join(',')}`;
      return 'Dr';
    }

    function refreshDrumCueInputAuto() {
      if (draftDrumCueEditedManually) return;
      inputDrumCueText.value = formatDrumCueLabel(draftDrumPattern);
    }

    function getDefaultDrumPresetForCue(label) {
      const low = String(label || '').toLowerCase();
      if (/cross\s*stick|stick/i.test(low)) return 'crossstick';
      return 'rock';
    }

    function getDrumSoundMode() {
      return store.state.song.drumSoundMode === 'acoustic' ? 'acoustic' : 'electronic';
    }

    function syncDrumKitModeUI() {
      const mode = getDrumSoundMode();
      audio.setDrumKitMode(mode);
      if (selDrumKit) selDrumKit.value = mode;
      if (modalDrumKitSwitch) {
        modalDrumKitSwitch.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.kit === mode));
      }
      const dockKitSwitch = document.getElementById('dock-drum-kit-switch');
      if (dockKitSwitch) {
        dockKitSwitch.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.kit === mode));
      }
    }

    function setDrumSoundMode(mode) {
      const next = mode === 'acoustic' ? 'acoustic' : 'electronic';
      audio.setDrumKitMode(next);
      store.setSongField('drumSoundMode', next);
      showToast(next === 'acoustic' ? '已切換為真實鼓組音色 (Acoustic)' : '已切換為電子鼓音色');
    }

    function openDrumSequencerModal(item, options = {}) {
      editingDrumTargetId = item.id;
      drumReturnBarIdx = options.returnBarIdx !== undefined ? options.returnBarIdx : null;
      const base = createEmptyDrumPattern();
      const split = createDefaultSplit32();
      if (item.drumPattern) {
        BandChart.DRUM_KIT_PIECES.forEach((piece) => {
          if (Array.isArray(item.drumPattern[piece.id])) {
            base[piece.id] = normalizeTo32(item.drumPattern[piece.id], false);
            const pSplit = deriveSplit32FromPattern(base[piece.id]);
            for (let s = 0; s < 16; s++) {
              if (pSplit[s]) split[s] = true;
            }
          }
        });
      } else {
        Object.assign(base, applyDrumPreset(getDefaultDrumPresetForCue(item.text)));
      }
      draftDrumPattern = base;
      draftDrumSplit32 = split;
      const autoLabel = formatDrumCueLabel(draftDrumPattern);
      const curText = String(item.text || 'Dr').trim();
      const hasExplicitLabel = curText !== 'Dr' && /^dr\s*:/i.test(curText);
      draftDrumCueEditedManually = hasExplicitLabel && curText !== autoLabel;
      chkDrumCueText.checked = hasExplicitLabel || curText === 'Dr';
      inputDrumCueText.value = hasExplicitLabel ? curText : autoLabel;
      btnSaveDrum.textContent = drumReturnBarIdx !== null ? '套用並返回' : '套用並儲存';
      btnCancelDrum.textContent = drumReturnBarIdx !== null ? '取消返回' : '取消';
      syncDrumKitModeUI();
      renderDrumSequencer();
      modalDrum.classList.remove('hidden');
    }

    function closeDrumModal() {
      audio.stop();
      const retBar = drumReturnBarIdx;
      editingDrumTargetId = null;
      drumReturnBarIdx = null;
      modalDrum.classList.add('hidden');
      if (retBar !== null) openBarHubModal(retBar);
    }

    function isCompHit(v) {
      return v === true || v === 1 || v === 'hit';
    }

    function isCompHold(v) {
      return v === 2 || v === 'hold';
    }

    function isCompActive(v) {
      return isCompHit(v) || isCompHold(v);
    }

    function applyChordCompPreset(presetName) {
      const p = new Array(32).fill(false);
      if (presetName === 'sustain') {
        p[0] = 'hit';
        for (let i = 1; i < 32; i++) p[i] = 'hold';
      } else if (presetName === 'halves') {
        p[0] = 'hit';
        for (let i = 1; i < 16; i++) p[i] = 'hold';
        p[16] = 'hit';
        for (let i = 17; i < 32; i++) p[i] = 'hold';
      } else if (presetName === 'quarters') {
        [0, 8, 16, 24].forEach((st) => {
          p[st] = 'hit';
          for (let d = 1; d <= 5; d++) p[st + d] = 'hold';
        });
      } else if (presetName === 'eighths') {
        [0, 4, 8, 12, 16, 20, 24, 28].forEach((st) => (p[st] = 'hit'));
      } else if (presetName === 'push') {
        p[0] = 'hit';
        for (let i = 1; i <= 9; i++) p[i] = 'hold';
        p[12] = 'hit';
        for (let i = 13; i <= 21; i++) p[i] = 'hold';
        p[24] = 'hit';
        for (let i = 25; i <= 29; i++) p[i] = 'hold';
      }
      return p;
    }

    function buildChordCompGridHTML(pattern, split32) {
      const visible = [];
      for (let s = 0; s < 16; s++) {
        const isSplit = Boolean(split32[s]);
        if (!isSplit) {
          const st = s * 2;
          const code = isCompHit(pattern[st]) ? 'hit' : isCompHold(pattern[st]) ? 'hold' : 'off';
          visible.push({ s, startStep: st, span: 2, code });
        } else {
          const st0 = s * 2;
          const st1 = s * 2 + 1;
          visible.push({ s, startStep: st0, span: 1, code: isCompHit(pattern[st0]) ? 'hit' : isCompHold(pattern[st0]) ? 'hold' : 'off' });
          visible.push({ s, startStep: st1, span: 1, code: isCompHit(pattern[st1]) ? 'hit' : isCompHold(pattern[st1]) ? 'hold' : 'off' });
        }
      }

      let html = '<div class="seq-grid is-comp-grid">' + renderSeqHeaderRow('和弦按壓拍點', split32);
      html += '<div class="seq-row"><span class="seq-row-label">按壓 / 拉長音</span><div class="seq-slots">';
      let vIdx = 0;
      for (let s = 0; s < 16; s++) {
        const isSplit = Boolean(split32[s]);
        const altBeat = Math.floor(s / 4) % 2 === 1 ? 'is-alt-beat' : '';
        html += `<div class="seq-slot ${isSplit ? 'is-split' : ''}">`;
        const count = isSplit ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const vc = visible[vIdx];
          const prevActive = vIdx > 0 && visible[vIdx - 1].code !== 'off';
          const nextIsHold = vIdx + 1 < visible.length && visible[vIdx + 1].code === 'hold';
          const cls = ['seq-cell', altBeat];
          if (vc.code === 'hit') {
            cls.push('is-on', 'is-comp-hit');
            if (nextIsHold) cls.push('has-hold-next');
          } else if (vc.code === 'hold') {
            cls.push('is-on', 'is-comp-hold');
            if (prevActive) cls.push('has-hold-prev');
            if (nextIsHold) cls.push('has-hold-next');
          }
          html += `<button type="button" class="${cls.join(' ')}" data-step="${vc.startStep}" data-span="${vc.span}" title="點擊切換短音；按住向右拖曳或 Shift+點擊可拉長音"></button>`;
          vIdx++;
        }
        html += '</div>';
      }
      html += '</div></div></div>';
      return html;
    }

    function applyCompSpanPattern(basePattern, startStep, endStep) {
      const next = [...basePattern];
      next[startStep] = 'hit';
      for (let k = startStep + 1; k <= endStep && k < 32; k++) {
        next[k] = 'hold';
      }
      let tail = endStep + 1;
      while (tail < 32 && isCompHold(next[tail])) {
        next[tail] = false;
        tail++;
      }
      return next;
    }

    function refreshCompGridCellClasses(gridWrapEl, previewPat) {
      const cells = Array.from(gridWrapEl.querySelectorAll('.seq-cell'));
      cells.forEach((cellEl, i) => {
        const st = Number(cellEl.dataset.step);
        const code = isCompHit(previewPat[st]) ? 'hit' : isCompHold(previewPat[st]) ? 'hold' : 'off';
        const prevSt = i > 0 ? Number(cells[i - 1].dataset.step) : -1;
        const nextSt = i + 1 < cells.length ? Number(cells[i + 1].dataset.step) : -1;
        const prevActive = prevSt >= 0 && isCompActive(previewPat[prevSt]);
        const nextIsHold = nextSt >= 0 && isCompHold(previewPat[nextSt]);
        cellEl.classList.toggle('is-on', code !== 'off');
        cellEl.classList.toggle('is-comp-hit', code === 'hit');
        cellEl.classList.toggle('is-comp-hold', code === 'hold');
        cellEl.classList.toggle('has-hold-prev', code === 'hold' && prevActive);
        cellEl.classList.toggle('has-hold-next', code !== 'off' && nextIsHold);
      });
    }

    function handleChordCompPointerDown(e, gridWrapEl, getPattern, onCommit) {
      if (e.button !== 0) return;
      const cell = e.target.closest('.seq-cell');
      if (!cell) return;
      e.preventDefault();

      const startStep = Number(cell.dataset.step);
      const startSpan = Number(cell.dataset.span) || 2;
      const basePattern = [...getPattern()];

      if (e.shiftKey) {
        let hitIdx = -1;
        for (let k = startStep - 1; k >= 0; k--) {
          if (isCompHit(basePattern[k])) {
            hitIdx = k;
            break;
          }
        }
        if (hitIdx !== -1) {
          const next = applyCompSpanPattern(basePattern, hitIdx, startStep + startSpan - 1);
          onCommit(next);
          return;
        }
      }

      let curEndStep = startStep + startSpan - 1;
      let didDrag = false;

      const onMove = (ev) => {
        const overEl = document.elementFromPoint(ev.clientX, ev.clientY);
        const overCell = overEl ? overEl.closest('.seq-cell') : null;
        if (!overCell || !gridWrapEl.contains(overCell)) return;
        const oStep = Number(overCell.dataset.step);
        const oSpan = Number(overCell.dataset.span) || 2;
        if (oStep !== startStep) didDrag = true;
        const nextEnd = oStep >= startStep ? oStep + oSpan - 1 : startStep + startSpan - 1;
        if (nextEnd !== curEndStep || didDrag) {
          curEndStep = nextEnd;
          refreshCompGridCellClasses(gridWrapEl, applyCompSpanPattern(basePattern, startStep, curEndStep));
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', cleanup);
      };

      const onUp = () => {
        cleanup();
        if (didDrag) {
          onCommit(applyCompSpanPattern(basePattern, startStep, curEndStep));
          return;
        }
        const next = [...basePattern];
        if (isCompHit(next[startStep])) {
          next[startStep] = false;
          for (let k = startStep + 1; k < 32 && (k < startStep + startSpan || isCompHold(next[k])); k++) {
            next[k] = false;
          }
        } else if (isCompHold(next[startStep])) {
          for (let k = startStep; k < 32 && (k < startStep + startSpan || isCompHold(next[k])); k++) {
            next[k] = false;
          }
        } else {
          next[startStep] = 'hit';
          if (startSpan > 1 && startStep + 1 < 32 && isCompHold(next[startStep + 1])) {
            next[startStep + 1] = false;
          }
        }
        onCommit(next);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', cleanup);
    }

    function renderMelodyRoll() {
      melodyModeSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.melmode === draftMelodyMode);
      });
      melodyLinePresets.classList.toggle('hidden', draftMelodyMode !== 'melody');
      melodyChordPresets.classList.toggle('hidden', draftMelodyMode !== 'chord');

      if (draftMelodyMode === 'chord') {
        melodyFooterHint.textContent = '按壓和弦模式：點擊為單點短音，按住向右拖曳（或 Shift+點擊）可拉出長音條；點拍點字母切 32 分音符。';
        melodyGridWrap.innerHTML = buildChordCompGridHTML(draftChordCompPattern, draftChordCompSplit32);
        return;
      }

      melodyFooterHint.textContent = '卓著簡譜旋律線：可按把位鍵盤（含黑鍵）或點網格輸入，按 −/+ 可升降八度把位。';
      const targetEl = store.getActivePage().elements.find((x) => x.id === editingMelodyTargetId);
      const zSvg = BandChart.SVG.renderZhuozhuoBarMelodySVG(draftMelodyPattern, {
        width: 240,
        height: 30,
        fontSize: 12,
        color: targetEl?.color || '#1c4e5e',
      });
      melodyGridWrap.innerHTML =
        `<div class="zhuozhuo-preview-bar"><span>卓著簡譜預覽</span>${zSvg}</div>` +
        buildMelodyNotesGridHTML(draftMelodyPattern, draftMelodySplit32, modalMelodyOctShift, modalMelodyActiveStep);
    }

    function openMelodyRollModal(item, options = {}) {
      editingMelodyTargetId = item.id;
      melodyReturnBarIdx = options.returnBarIdx !== undefined ? options.returnBarIdx : null;
      melodyModalTitle.textContent = `🎹 樂器演奏編輯（${item.text || 'Pi'}）`;
      draftMelodyPattern = normalizeTo32(item.melodyPattern, null);
      draftMelodySplit32 = deriveSplit32FromPattern(draftMelodyPattern);
      modalMelodyActiveStep = 0;
      const firstNote = draftMelodyPattern.find((t) => t && t !== '-' && t !== '0');
      if (firstNote && BandChart.SVG?.parseJianpuToken) {
        modalMelodyOctShift = BandChart.SVG.parseJianpuToken(firstNote)?.octave || 0;
      } else {
        modalMelodyOctShift = 0;
      }
      if (Array.isArray(item.chordCompPattern)) {
        draftChordCompPattern = normalizeTo32(item.chordCompPattern, false);
        draftChordCompSplit32 = deriveSplit32FromPattern(draftChordCompPattern);
      } else {
        draftChordCompPattern = applyChordCompPreset('sustain');
        draftChordCompSplit32 = createDefaultSplit32();
      }
      const hasMelNotes = draftMelodyPattern.some(Boolean);
      const hasCompHits = Array.isArray(item.chordCompPattern) && item.chordCompPattern.some(Boolean);
      draftMelodyMode =
        item.melodyMode === 'chord' || item.melodyMode === 'melody'
          ? item.melodyMode
          : hasCompHits && !hasMelNotes
          ? 'chord'
          : 'melody';
      btnSaveMelody.textContent = melodyReturnBarIdx !== null ? '套用並返回' : '套用並儲存';
      btnCancelMelody.textContent = melodyReturnBarIdx !== null ? '取消返回' : '取消';
      renderMelodyRoll();
      modalMelody.classList.remove('hidden');
    }

    function closeMelodyModal() {
      audio.stop();
      const retBar = melodyReturnBarIdx;
      editingMelodyTargetId = null;
      melodyReturnBarIdx = null;
      modalMelody.classList.add('hidden');
      if (retBar !== null) openBarHubModal(retBar);
    }

    function openInstrumentEditor(item, options = {}) {
      const kind = normInstKind(item.text);
      if (kind === 'drum') openDrumSequencerModal(item, options);
      else openMelodyRollModal(item, options);
    }

    function applyChordRhythmPreset(presetName) {
      const p = new Array(32).fill(false);
      if (presetName === 'quarters') {
        [0, 4, 8, 12].forEach((s) => (p[s * 2] = true));
      } else if (presetName === 'push') {
        [0, 6, 12].forEach((s) => (p[s * 2] = true));
      } else if (presetName === 'eighths') {
        [0, 2, 4, 6, 8, 10, 12, 14].forEach((s) => (p[s * 2] = true));
      }
      return p;
    }

    function renderChordRhythmRoll() {
      chordRhythmGridWrap.innerHTML = buildSingleTrackGridHTML('和弦彈奏點', '刷弦 / 切分打點', draftChordRhythm, draftChordSplit32);
    }

    function openChordRhythmModal(barIdx, returnBarIdx = null) {
      editingChordRhythmBarIdx = Math.max(0, Math.min(53, Number(barIdx) || 0));
      chordRhythmReturnBarIdx = returnBarIdx !== undefined ? returnBarIdx : null;
      const { eighthChords, allChordEls } = getEighthChordsForBar(editingChordRhythmBarIdx);
      chordRhythmTitle.textContent = `🎹 和弦與拍點節奏（第 ${editingChordRhythmBarIdx + 1} 小節）`;

      crChordInputs.forEach((inp, idx) => {
        if (inp) inp.value = eighthChords[idx] || '';
      });

      const owner = allChordEls.find((c) => Array.isArray(c.chordRhythm) && c.chordRhythm.some(Boolean));
      if (owner) {
        draftChordRhythm = normalizeTo32(owner.chordRhythm, false);
        draftChordSplit32 = deriveSplit32FromPattern(draftChordRhythm);
      } else {
        draftChordRhythm = applyChordRhythmPreset('quarters');
        draftChordSplit32 = createDefaultSplit32();
      }
      btnSaveChordRhythm.textContent = chordRhythmReturnBarIdx !== null ? '套用並返回' : '套用並儲存';
      btnCancelChordRhythm.textContent = chordRhythmReturnBarIdx !== null ? '取消返回' : '取消';
      renderChordRhythmRoll();
      modalChordRhythm.classList.remove('hidden');
    }

    function closeChordRhythmModal() {
      audio.stop();
      const retBar = chordRhythmReturnBarIdx;
      editingChordRhythmBarIdx = null;
      chordRhythmReturnBarIdx = null;
      modalChordRhythm.classList.add('hidden');
      if (retBar !== null) openBarHubModal(retBar);
    }

    function closeContextMenu() {
      contextMenuEl.classList.add('hidden');
      contextMenuEl.innerHTML = '';
    }

    function placeRepeatSignInBar(barIdx, rep) {
      const geo = getBarGeometry(barIdx);
      const color = '#111827';
      if (rep.id === 'volta-1' || rep.id === 'volta-2' || rep.id === 'volta-custom') {
        const label = rep.id === 'volta-1' ? '1.' : rep.id === 'volta-2' ? '2.' : '3.';
        return store.addElement({
          type: 'volta',
          label,
          spanBars: 1,
          color,
          x: geo.left + 2,
          y: geo.rowTop - 16,
        });
      }
      const isNavAbove = ['segno', 'coda', 'to-coda', 'ds', 'dc', 'fine'].includes(rep.id);
      const isEndLine = rep.id === 'repeat-end' || rep.id === 'final-bar' || rep.id === 'double-bar';
      const x = isNavAbove
        ? geo.left + geo.barWidth * 0.5
        : isEndLine
        ? geo.left + geo.barWidth - 4
        : rep.id === 'repeat-both'
        ? geo.left
        : geo.left + 4;
      const y = isNavAbove ? geo.rowTop - 26 : geo.rowTop;
      return store.addElement({
        type: 'repeat',
        signId: rep.id,
        color,
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      });
    }

    function appendContextColorSection(curColor, onPick) {
      const lbl = document.createElement('div');
      lbl.className = 'ctx-section-label';
      lbl.textContent = '🎨 顏色調整';
      contextMenuEl.appendChild(lbl);

      const row = document.createElement('div');
      row.className = 'ctx-colors-row';
      BandChart.TAG_COLORS.forEach((col) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `color-dot ${col === curColor ? 'is-active' : ''}`;
        dot.style.background = col;
        dot.title = col;
        dot.addEventListener('click', (ev) => {
          ev.stopPropagation();
          closeContextMenu();
          onPick(col);
        });
        row.appendChild(dot);
      });
      contextMenuEl.appendChild(row);
    }

    function appendContextRepeatSection(barIdx, currentRepeatItem = null) {
      const lbl = document.createElement('div');
      lbl.className = 'ctx-section-label';
      lbl.textContent = currentRepeatItem ? '🔁 切換此反覆記號' : `🔁 第 ${barIdx + 1} 小節加入反覆記號`;
      contextMenuEl.appendChild(lbl);

      const grid = document.createElement('div');
      grid.className = 'ctx-repeat-grid';
      const quickReps = [
        { id: 'repeat-start', short: '||:' },
        { id: 'repeat-end', short: ':||' },
        { id: 'repeat-both', short: ':||:' },
        { id: 'double-bar', short: '||' },
        { id: 'final-bar', short: '||]' },
        { id: 'volta-1', short: '1.' },
        { id: 'volta-2', short: '2.' },
        { id: 'segno', short: 'Segno' },
        { id: 'coda', short: 'Coda' },
        { id: 'to-coda', short: 'ToCoda' },
        { id: 'ds', short: 'D.S.' },
        { id: 'fine', short: 'Fine' },
      ];
      quickReps.forEach((rep) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ctx-rep-btn';
        b.textContent = rep.short;
        b.addEventListener('click', (ev) => {
          ev.stopPropagation();
          closeContextMenu();
          if (currentRepeatItem && currentRepeatItem.type === 'repeat' && !rep.id.startsWith('volta-')) {
            store.updateElement(currentRepeatItem.id, { signId: rep.id });
          } else if (currentRepeatItem && currentRepeatItem.type === 'volta' && rep.id.startsWith('volta-')) {
            store.updateElement(currentRepeatItem.id, { label: rep.short });
          } else {
            placeRepeatSignInBar(barIdx, rep);
          }
        });
        grid.appendChild(b);
      });
      contextMenuEl.appendChild(grid);
    }

    function openContextMenu(item, clientX, clientY) {
      const actions = [];
      const layout = BandChart.computePageLayout(store.state.song);
      const itemBarIdx = BandChart.findNearestBarIndexForCoords(layout, item.x, item.y);
      if (item.type === 'sixteenth') {
        const currentShow =
          item.showNumbers !== undefined ? item.showNumbers : Boolean(store.state.settings.showPatternNumbers);
        actions.push({
          label: currentShow ? '✓ 顯示此拍點數字' : '顯示此拍點數字',
          hint: currentShow ? '點擊隱藏' : '點擊開啟',
          onClick: () => {
            store.updateElement(item.id, { showNumbers: !currentShow });
          },
        });
        if (item.patternId !== '0') {
          actions.push({
            label: '填寫簡譜音階...',
            onClick: () => {
              editor.selectedIds = new Set([item.id]);
              editor.renderElements();
              editor.onRequestEditScales?.(item);
            },
          });
        }
        const curStyle = item.notationStyle || store.state.settings.sixteenthStyle || 'sustained';
        actions.push({
          label: curStyle === 'sustained' ? '改為「明確拍點休止」' : '改為「標準連音記譜」',
          onClick: () => {
            store.updateElement(item.id, { notationStyle: curStyle === 'sustained' ? 'grid' : 'sustained' });
          },
        });
        actions.push({ sep: true });
      } else if (item.type === 'instrument') {
        const isDrum = normInstKind(item.text) === 'drum';
        actions.push({
          label: isDrum ? '🥁 編輯鼓組節奏...' : '🎹 編輯樂器旋律...',
          onClick: () => openInstrumentEditor(item),
        });
        actions.push({
          label: '編輯樂器名稱',
          onClick: () => editor.openInlineEditExisting(item),
        });
        actions.push({ sep: true });
      } else if (item.type === 'chord') {
        actions.push({
          label: '🎹 編輯和弦與拍點節奏...',
          onClick: () => {
            openChordRhythmModal(itemBarIdx, null);
          },
        });
        actions.push({
          label: '♭ 降記號 (作用於和弦)',
          onClick: () => {
            const next = BandChart.ChordInput.applyAccidentalToChord(item.text, 'flat');
            store.updateElement(item.id, { text: next });
            showToast(`和弦調整：${item.text} → ${next}`);
          },
        });
        actions.push({
          label: '♮ 還原記號 (取消升降)',
          onClick: () => {
            const next = BandChart.ChordInput.applyAccidentalToChord(item.text, 'natural');
            store.updateElement(item.id, { text: next });
            showToast(`和弦調整：${item.text} → ${next}`);
          },
        });
        actions.push({
          label: '♯ 升記號 (作用於和弦)',
          onClick: () => {
            const next = BandChart.ChordInput.applyAccidentalToChord(item.text, 'sharp');
            store.updateElement(item.id, { text: next });
            showToast(`和弦調整：${item.text} → ${next}`);
          },
        });
        actions.push({
          label: '編輯文字 / 內容',
          onClick: () => editor.openInlineEditExisting(item),
        });
        actions.push({ sep: true });
      } else if (['jianpu', 'section', 'volta', 'modulation', 'expression'].includes(item.type)) {
        actions.push({
          label: '編輯文字 / 內容',
          onClick: () => editor.openInlineEditExisting(item),
        });
        if (item.type === 'volta') {
          const curSpan = Math.max(0.5, Math.min(6, Number(item.spanBars) || 1));
          const smaller = Math.max(0.5, Math.round((curSpan - 0.5) * 2) / 2);
          const bigger = Math.min(6, Math.round((curSpan + 0.5) * 2) / 2);
          actions.push({ sep: true });
          if (curSpan > 0.5) {
            actions.push({
              label: `↔️ 縮小 1/2 小節 (${curSpan} → ${smaller})`,
              onClick: () => store.updateElement(item.id, { spanBars: smaller }),
            });
          }
          if (curSpan < 6) {
            actions.push({
              label: `↔️ 加寬 1/2 小節 (${curSpan} → ${bigger})`,
              onClick: () => store.updateElement(item.id, { spanBars: bigger }),
            });
          }
          [1, 2, 3, 4].forEach((n) => {
            actions.push({
              label: `${curSpan === n ? '✓ ' : ''}跨 ${n} 小節寬度`,
              onClick: () => store.updateElement(item.id, { spanBars: n }),
            });
          });
        }
        actions.push({ sep: true });
      }

      actions.push({
        label: '複製',
        onClick: () => editor.duplicateSelected(),
      });
      actions.push({
        label: '刪除',
        danger: true,
        onClick: () => editor.deleteSelected(),
      });

      contextMenuEl.innerHTML = '';
      actions.forEach((act) => {
        if (act.sep) {
          const sep = document.createElement('div');
          sep.className = 'ctx-sep';
          contextMenuEl.appendChild(sep);
          return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ctx-item ${act.danger ? 'is-danger' : ''}`;
        btn.innerHTML = `<span>${escapeHTML(act.label)}</span>${act.hint ? `<span style="font-size:11px;opacity:.6">${escapeHTML(act.hint)}</span>` : ''}`;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          closeContextMenu();
          act.onClick();
        });
        contextMenuEl.appendChild(btn);
      });

      const sepColor = document.createElement('div');
      sepColor.className = 'ctx-sep';
      contextMenuEl.appendChild(sepColor);
      appendContextColorSection(item.color || '#111827', (col) => {
        store.updateElement(item.id, { color: col });
      });

      const sepRep = document.createElement('div');
      sepRep.className = 'ctx-sep';
      contextMenuEl.appendChild(sepRep);
      appendContextRepeatSection(
        itemBarIdx,
        item.type === 'repeat' || item.type === 'volta' ? item : null
      );

      contextMenuEl.classList.remove('hidden');
      const rect = contextMenuEl.getBoundingClientRect();
      const left = Math.min(clientX, window.innerWidth - rect.width - 8);
      const top = Math.min(clientY, window.innerHeight - rect.height - 8);
      contextMenuEl.style.left = `${Math.max(8, left)}px`;
      contextMenuEl.style.top = `${Math.max(8, top)}px`;
    }

    function formatInstrumentCueLabel(baseLabel, mode) {
      if (mode === 'only') return `${baseLabel} Only`;
      if (mode === 'out') return `${baseLabel} Out`;
      return baseLabel;
    }

    function getBarGeometry(barIdx) {
      const layout = BandChart.computePageLayout(store.state.song);
      const b = layout.bars[Math.max(0, Math.min(53, barIdx))];
      return {
        layout,
        left: b.left,
        right: b.right,
        rowTop: b.top,
        rowBottom: b.bottom,
        barWidth: b.width,
        barHeight: b.height,
        wUnits: b.wUnits,
        hUnits: b.hUnits,
      };
    }

    function isElementInBar(el, barIdx) {
      const layout = BandChart.computePageLayout(store.state.song);
      return BandChart.findNearestBarIndexForCoords(layout, el.x, el.y) === barIdx;
    }

    function placeInstrumentCueInBar(barIdx, text, color, cueRole, extraProps = {}) {
      const { layout, left, rowTop } = getBarGeometry(barIdx);
      const pos = BandChart.Editor.resolveNonOverlappingMarkerPos(
        left + 5,
        rowTop + 26,
        text,
        store.getActivePage().elements,
        null,
        'instrument',
        layout
      );
      const isDrum = normInstKind(text) === 'drum' && !/^roll\s*cymbal$|^rc$/i.test(String(text || '').trim());
      const drumDefaults =
        isDrum && cueRole !== 'out' && !extraProps.drumPattern
          ? {
              drumPattern: applyDrumPreset(getDefaultDrumPresetForCue(text)),
              showDrumNotation: true,
            }
          : {};
      return store.addElement({
        type: 'instrument',
        text,
        color,
        cueRole,
        x: pos.x,
        y: pos.y,
        ...drumDefaults,
        ...extraProps,
      });
    }

    function stripCueSuffix(text) {
      return String(text || '')
        .replace(/\s+(Only|Out|In)$/i, '')
        .trim();
    }

    function detectCueRole(el) {
      if (el.cueRole) return el.cueRole;
      if (/\bOnly$/i.test(el.text || '')) return 'only';
      if (/\bOut$/i.test(el.text || '')) return 'out';
      return 'in';
    }

    function getChordSlotsForBar(barIdx, subdiv = 8) {
      const { left, barWidth } = getBarGeometry(barIdx);
      const count = subdiv === 16 ? 16 : 8;
      const chords = store
        .getActivePage()
        .elements.filter((el) => el.type === 'chord' && isElementInBar(el, barIdx))
        .sort((a, b) => a.x - b.x);
      const slotEls = new Array(count).fill(null);
      const slotChords = new Array(count).fill('');
      chords.forEach((el) => {
        let slot = Math.max(0, Math.min(count - 1, Math.floor(((el.x - left) / barWidth) * count)));
        while (slot < count && slotEls[slot]) slot++;
        if (slot < count) {
          slotEls[slot] = el;
          slotChords[slot] = el.text || '';
        }
      });
      return { slotChords, slotEls, allChordEls: chords };
    }

    function getEighthChordsForBar(barIdx) {
      const { slotChords, slotEls, allChordEls } = getChordSlotsForBar(barIdx, 8);
      return { eighthChords: slotChords, eighthEls: slotEls, allChordEls };
    }

    function commitChordRhythmModalChords(barIdx, chordRhythmPattern = null, valuesOverride = null, recordHistory = true, subdiv = 8) {
      const count = subdiv === 16 ? 16 : 8;
      const { left, rowTop, barWidth } = getBarGeometry(barIdx);
      const { slotEls, allChordEls } = getChordSlotsForBar(barIdx, count);
      const values = (Array.isArray(valuesOverride)
        ? valuesOverride.slice(0, count).map((v) => String(v || '').trim())
        : crChordInputs.map((inp) => (inp ? inp.value.trim() : ''))
      ).map((v) => {
        if (!v) return '';
        if (BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(v)) return '';
        return BandChart.ChordInput ? BandChart.ChordInput.normalizeChordText(v) : v;
      });
      const hasRhythmHits = Array.isArray(chordRhythmPattern) && chordRhythmPattern.some(Boolean);
      const hasAnyChord = values.some(Boolean);
      if (hasRhythmHits && !hasAnyChord) {
        values[0] = '1';
      }

      if (recordHistory) store.pushHistory();
      const page = store.getActivePage();
      const createdOrKeptIds = [];
      let primaryId = null;

      // Clear any extra chords beyond the target subdivision slots cleanly, then sync slots
      const slotIds = new Set(slotEls.filter(Boolean).map((e) => e.id));
      allChordEls.forEach((c) => {
        if (!slotIds.has(c.id)) {
          page.elements = page.elements.filter((el) => el.id !== c.id);
        }
      });

      for (let s = 0; s < count; s++) {
        const val = values[s];
        const existing = slotEls[s];
        if (val) {
          if (existing) {
            const idx = page.elements.findIndex((x) => x.id === existing.id);
            if (idx !== -1) {
              page.elements[idx] = {
                ...page.elements[idx],
                text: val,
                x: Math.round((left + 2 + s * (barWidth / count)) * 10) / 10,
                y: Math.round((rowTop + 12) * 10) / 10,
                chordRhythm: primaryId === null ? (hasRhythmHits ? [...chordRhythmPattern] : null) : null,
              };
              if (primaryId === null) primaryId = existing.id;
              createdOrKeptIds.push(existing.id);
            }
          } else {
            const created = {
              id: BandChart.uid('el'),
              type: 'chord',
              text: val,
              fontSize: 17,
              color: '#111827',
              bold: true,
              x: Math.round((left + 2 + s * (barWidth / count)) * 10) / 10,
              y: Math.round((rowTop + 12) * 10) / 10,
              chordRhythm: primaryId === null ? (hasRhythmHits ? [...chordRhythmPattern] : null) : null,
            };
            page.elements.push(created);
            if (primaryId === null) primaryId = created.id;
            createdOrKeptIds.push(created.id);
          }
        } else if (existing) {
          page.elements = page.elements.filter((x) => x.id !== existing.id);
        }
      }

      store.notify('elements');
      return createdOrKeptIds;
    }

    function updateChordRhythmSummary(barIdx) {
      const { eighthChords, allChordEls } = getEighthChordsForBar(barIdx);
      const chordListText = eighthChords.filter(Boolean).join(' → ');
      const withRhythm = allChordEls.find((c) => Array.isArray(c.chordRhythm) && c.chordRhythm.some(Boolean));
      if (withRhythm) {
        const activeSteps = withRhythm.chordRhythm.filter(Boolean).length;
        const has32 = withRhythm.chordRhythm.length >= 32 && withRhythm.chordRhythm.some((v, idx) => idx % 2 === 1 && v);
        barHubChordRhythmSummary.textContent = `和弦：${chordListText || '無'} ｜ 自訂節奏（${activeSteps} 個打點${has32 ? '，含 32 分切分' : '，16 分精度'}）`;
      } else {
        barHubChordRhythmSummary.textContent = chordListText
          ? `目前和弦：${chordListText}（預設拍點，點右方按鈕可編輯 8 分和弦與 16/32 分拍點節奏）`
          : '尚未設定和弦，點右方「編輯和弦與拍點節奏」按鈕即可新增。';
      }
    }

    function copyBarRangeToClipboard(startIdx, endIdx) {
      const s = Math.max(0, Math.min(53, Math.min(startIdx, endIdx)));
      const e = Math.max(0, Math.min(53, Math.max(startIdx, endIdx)));
      const layout = BandChart.computePageLayout(store.state.song);
      const pageEls = store.getActivePage().elements;
      const bars = [];
      for (let i = s; i <= e; i++) {
        const b = layout.bars[i];
        const els = pageEls
          .filter((el) => BandChart.findNearestBarIndexForCoords(layout, el.x, el.y) === i)
          .map((el) => {
            const clone = JSON.parse(JSON.stringify(el));
            delete clone.id;
            return {
              data: clone,
              rx: b.width > 0 ? (el.x - b.left) / b.width : 0,
              dy: el.y - b.top,
            };
          });
        bars.push({ els });
      }
      barClipboard = { count: bars.length, bars };
      showToast(s === e ? `已複製第 ${s + 1} 小節內容` : `已複製第 ${s + 1}～${e + 1} 小節（共 ${bars.length} 小節）`);
      updateUI();
    }

    function pasteClipboardToBar(targetStartIdx) {
      if (!barClipboard || !barClipboard.bars.length) {
        showToast('尚未複製任何小節內容');
        return false;
      }
      const start = Math.max(0, Math.min(53, Number(targetStartIdx) || 0));
      const end = Math.min(53, start + barClipboard.count - 1);
      const layout = BandChart.computePageLayout(store.state.song);
      const page = store.getActivePage();

      store.pushHistory();
      // Remove existing elements in target range before pasting
      const targetSet = new Set();
      for (let i = start; i <= end; i++) targetSet.add(i);
      page.elements = page.elements.filter((el) => !targetSet.has(BandChart.findNearestBarIndexForCoords(layout, el.x, el.y)));

      const newCreated = [];
      for (let offset = 0; offset < barClipboard.bars.length; offset++) {
        const destIdx = start + offset;
        if (destIdx > 53) break;
        const tb = layout.bars[destIdx];
        const srcBar = barClipboard.bars[offset];
        for (const item of srcBar.els) {
          const clone = JSON.parse(JSON.stringify(item.data));
          clone.id = BandChart.uid('el');
          clone.x = Math.round((tb.left + item.rx * tb.width) * 10) / 10;
          clone.y = Math.round((tb.top + item.dy) * 10) / 10;
          page.elements.push(clone);
          newCreated.push(clone);
        }
      }

      editor.barPasteArmed = false;
      editor.setSelectedBarRange(start, end);
      store.notify('elements');
      showToast(start === end ? `已貼上至第 ${start + 1} 小節` : `已貼上至第 ${start + 1}～${end + 1} 小節`);
      return true;
    }

    function adjustGridUnits(scope, axis, delta, explicitBarRange = null) {
      const curLayout = BandChart.computePageLayout(store.state.song);
      const spec = BandChart.getPaperSpec(store.state.song.paperSize || 'A4');
      const specDefaultBars = spec.barsPerRow || 6;

      store.updateGridConfigWithReflow((cfg) => {
        if (axis === 'w') {
          if (scope === 'global') {
            const curBars = Math.max(1, Math.min(8, Number(cfg.barsPerRow) || specDefaultBars));
            const nextBars = Math.max(1, Math.min(8, curBars + delta));
            cfg.barsPerRow = nextBars === specDefaultBars ? null : nextBars;
            cfg.rowBarsMap = {};
            return cfg;
          }
          const range =
            explicitBarRange ||
            editor.selectedBarRange ||
            (editor.activeBarIndex !== null && editor.activeBarIndex !== undefined
              ? { start: editor.activeBarIndex, end: editor.activeBarIndex }
              : { start: editor.startBarIndex || 0, end: editor.startBarIndex || 0 });
          const rowIndices = new Set();
          for (let i = range.start; i <= range.end; i++) {
            const b = curLayout.bars[i];
            if (b) rowIndices.add(b.row);
          }
          cfg.rowBarsMap = cfg.rowBarsMap || {};
          const globalBase = Math.max(1, Math.min(8, Number(cfg.barsPerRow) || specDefaultBars));
          rowIndices.forEach((rIdx) => {
            const curCount = curLayout.rows[rIdx]?.barsCount || globalBase;
            const nextCount = Math.max(1, Math.min(8, curCount + delta));
            if (nextCount === globalBase) {
              delete cfg.rowBarsMap[rIdx];
              delete cfg.rowBarsMap[String(rIdx)];
            } else {
              cfg.rowBarsMap[rIdx] = nextCount;
            }
          });
          return cfg;
        }

        if (scope === 'global') {
          cfg.globalHeightDelta = Math.max(-2, Math.min(12, (cfg.globalHeightDelta || 0) + delta));
          return cfg;
        }
        const range =
          explicitBarRange ||
          editor.selectedBarRange ||
          (editor.activeBarIndex !== null && editor.activeBarIndex !== undefined
            ? { start: editor.activeBarIndex, end: editor.activeBarIndex }
            : { start: editor.startBarIndex || 0, end: editor.startBarIndex || 0 });
        const map = (cfg.barHeightDeltas = cfg.barHeightDeltas || {});
        const base = BandChart.GRID.subRows + (cfg.globalHeightDelta || 0);
        for (let i = range.start; i <= range.end; i++) {
          const cur = Number(map[i] ?? map[String(i)]) || 0;
          const nextUnits = Math.max(2, Math.min(16, base + cur + delta));
          const nextDelta = nextUnits - base;
          if (nextDelta === 0) {
            delete map[i];
            delete map[String(i)];
          } else {
            map[i] = nextDelta;
          }
        }
        return cfg;
      });
    }

    function toggleRowBreakAtBar(barIdx) {
      const layout = BandChart.computePageLayout(store.state.song);
      const bObj = layout.bars[barIdx];
      if (!bObj) return;
      const rowIdx = bObj.row;
      const curRowCount = bObj.rowBarsCount || layout.rows[rowIdx]?.barsCount || layout.barsPerRow || 6;
      const spec = BandChart.getPaperSpec(store.state.song.paperSize || 'A4');
      const defaultBars = Math.max(
        1,
        Math.min(8, Number(store.state.song.gridConfig?.barsPerRow) || spec.barsPerRow || 6)
      );

      const isLastInRow = bObj.bar === curRowCount - 1;
      if (isLastInRow && curRowCount !== defaultBars) {
        store.updateGridConfigWithReflow((cfg) => {
          if (cfg.rowBarsMap) {
            delete cfg.rowBarsMap[rowIdx];
            delete cfg.rowBarsMap[String(rowIdx)];
          }
          return cfg;
        });
        showToast(`已取消第 ${rowIdx + 1} 列斷行，恢復每列均分 ${defaultBars} 小節`);
        return;
      }

      const nextCount = isLastInRow ? curRowCount : Math.max(1, Math.min(8, bObj.bar + 1));
      if (nextCount === curRowCount) {
        showToast(`第 ${barIdx + 1} 小節已位於第 ${rowIdx + 1} 列列尾（共 ${curRowCount} 小節自動均分列寬）`);
        return;
      }
      store.updateGridConfigWithReflow((cfg) => {
        cfg.rowBarsMap = cfg.rowBarsMap || {};
        cfg.rowBarsMap[rowIdx] = nextCount;
        return cfg;
      });
      showToast(`第 ${barIdx + 1} 小節後已跳列，第 ${rowIdx + 1} 列自動均分為 ${nextCount} 小節寬`);
    }

    function getBarInstrumentStates(barIdx) {
      const geo = getBarGeometry(barIdx);
      const pageEls = store.getActivePage().elements;
      const timeline = BandChart.computeBarInstrumentTimeline(store.getActivePage(), store.state.song, geo.layout);
      const tState = timeline[barIdx];
      const barInstEls = pageEls.filter((el) => el.type === 'instrument' && isElementInBar(el, barIdx));

      const lineup = [...(store.state.song.lineup || BandChart.DEFAULT_INSTRUMENTS)];
      barInstEls.forEach((el) => {
        const base = stripCueSuffix(el.text);
        if (/^Band\s+(In|Out)$/i.test(base)) return;
        if (!lineup.some((item) => item.label.toLowerCase() === base.toLowerCase())) {
          lineup.push({ id: `bar-${base}`, label: base, color: el.color || '#334155', title: base });
        }
      });

      return lineup.map((inst) => {
        const matched = barInstEls.find((el) => stripCueSuffix(el.text).toLowerCase() === inst.label.toLowerCase());
        const instKey = BandChart.normalizeInstCue({ text: inst.label }).key;
        const contEntry = tState && tState.activeMap ? tState.activeMap.get(instKey) : null;
        const currentRole = matched ? detectCueRole(matched) : 'none';
        const isDrum = normInstKind(inst.label) === 'drum';
        const activeDrumPat = (matched && matched.drumPattern) || (contEntry && contEntry.drumPattern) || null;
        const activeMelMode = (matched && matched.melodyMode) || (contEntry && contEntry.melodyMode) || null;
        const activeCompPat =
          (matched && Array.isArray(matched.chordCompPattern) && matched.chordCompPattern.some(Boolean) && matched.chordCompPattern) ||
          (contEntry && Array.isArray(contEntry.chordCompPattern) && contEntry.chordCompPattern.some(Boolean) && contEntry.chordCompPattern) ||
          null;
        const activeMelPat =
          (matched && Array.isArray(matched.melodyPattern) && matched.melodyPattern.some(Boolean) && matched.melodyPattern) ||
          (contEntry && Array.isArray(contEntry.melodyPattern) && contEntry.melodyPattern.some(Boolean) && contEntry.melodyPattern) ||
          null;
        const hasCustom = Boolean(isDrum ? activeDrumPat : activeMelPat || activeCompPat);
        return { inst, matched, contEntry, currentRole, isDrum, activeDrumPat, activeMelMode, activeCompPat, activeMelPat, hasCustom };
      });
    }

    function ensureInstrumentCueForEdit(barIdx, entry) {
      const { inst, matched, isDrum, activeDrumPat, activeMelMode, activeCompPat, activeMelPat } = entry;
      let targetEl = matched;
      if (!targetEl) {
        const extra = {};
        if (isDrum && activeDrumPat) extra.drumPattern = JSON.parse(JSON.stringify(activeDrumPat));
        if (!isDrum) {
          if (activeMelMode) extra.melodyMode = activeMelMode;
          if (activeCompPat) extra.chordCompPattern = [...activeCompPat];
          if (activeMelPat) extra.melodyPattern = [...activeMelPat];
        }
        targetEl = placeInstrumentCueInBar(barIdx, inst.label, inst.color, 'in', extra);
      } else {
        const patch = {};
        if (detectCueRole(targetEl) === 'out') {
          patch.text = inst.label;
          patch.cueRole = 'in';
        }
        if (isDrum && !targetEl.drumPattern && activeDrumPat) {
          patch.drumPattern = JSON.parse(JSON.stringify(activeDrumPat));
        }
        if (!isDrum) {
          if (!targetEl.melodyMode && activeMelMode) patch.melodyMode = activeMelMode;
          if ((!Array.isArray(targetEl.chordCompPattern) || !targetEl.chordCompPattern.some(Boolean)) && activeCompPat) {
            patch.chordCompPattern = [...activeCompPat];
          }
          if ((!Array.isArray(targetEl.melodyPattern) || !targetEl.melodyPattern.some(Boolean)) && activeMelPat) {
            patch.melodyPattern = [...activeMelPat];
          }
        }
        if (Object.keys(patch).length > 0) {
          store.updateElement(targetEl.id, patch);
          targetEl = store.getActivePage().elements.find((x) => x.id === targetEl.id) || targetEl;
        }
      }
      return targetEl;
    }

    function renderBarHubModalContent() {
      if (activeBarHubIdx === null) return;
      const barIdx = activeBarHubIdx;
      const geo = getBarGeometry(barIdx);
      barHubTitle.textContent = `🎛️ 第 ${barIdx + 1} 小節 — 和弦與樂器編排`;
      const rowBarCount = geo.barObj?.rowBarsCount || geo.layout?.barsPerRow || 6;
      hubWVal.textContent = `${rowBarCount}小節/列`;
      hubHVal.textContent = `${geo.hUnits}格`;
      if (btnBarHubPaste) btnBarHubPaste.disabled = !barClipboard;

      updateChordRhythmSummary(barIdx);

      const states = getBarInstrumentStates(barIdx);
      barHubInstList.innerHTML = '';
      states.forEach((entry) => {
        const { inst, matched, contEntry, currentRole, isDrum, activeMelMode, activeCompPat, activeMelPat, hasCustom } = entry;

        const row = document.createElement('div');
        row.className = 'bar-hub-inst-row';

        const nameWrap = document.createElement('div');
        nameWrap.className = 'bar-hub-inst-name';
        const labelEl = document.createElement('span');
        labelEl.style.color = inst.color;
        labelEl.textContent = inst.title ? `${inst.label} (${inst.title.replace(/^[^\s]+\s*/, '')})` : inst.label;
        nameWrap.appendChild(labelEl);

        if (!matched && contEntry && contEntry.inherited) {
          const contBadge = document.createElement('span');
          contBadge.className = 'inst-cont-badge';
          contBadge.textContent = `持續中（自第 ${contEntry.enteredBarIdx + 1} 小節）`;
          nameWrap.appendChild(contBadge);
        }
        if (hasCustom) {
          const badge = document.createElement('span');
          badge.className = 'section-hint';
          badge.textContent = isDrum
            ? '已編鼓點'
            : activeMelMode === 'chord' || (activeCompPat && !activeMelPat)
            ? '已設：按壓和弦'
            : '已設：旋律線';
          nameWrap.appendChild(badge);
        }

        const controls = document.createElement('div');
        controls.className = 'bar-hub-inst-controls';

        const seg = document.createElement('div');
        seg.className = 'segmented-mini';
        [
          { role: 'none', label: '無' },
          { role: 'in', label: 'In' },
          { role: 'only', label: 'Only' },
          { role: 'out', label: 'Out' },
        ].forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `seg-btn ${currentRole === opt.role ? 'is-active' : ''}`;
          btn.textContent = opt.label;
          btn.addEventListener('click', () => {
            if (opt.role === 'none') {
              if (matched) store.deleteElement(matched.id);
            } else {
              const nextText = formatInstrumentCueLabel(inst.label, opt.role);
              if (matched) {
                store.updateElement(matched.id, { text: nextText, cueRole: opt.role, color: inst.color });
              } else {
                placeInstrumentCueInBar(barIdx, nextText, inst.color, opt.role);
              }
            }
            renderBarHubModalContent();
          });
          seg.appendChild(btn);
        });

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-xs btn-primary';
        editBtn.textContent = isDrum ? '🥁 編輯鼓組 →' : '🎹 編輯演奏 →';
        editBtn.addEventListener('click', () => {
          const targetEl = ensureInstrumentCueForEdit(barIdx, entry);
          modalBarHub.classList.add('hidden');
          openInstrumentEditor(targetEl, { returnBarIdx: barIdx });
        });

        controls.appendChild(seg);
        controls.appendChild(editBtn);
        row.appendChild(nameWrap);
        row.appendChild(controls);
        barHubInstList.appendChild(row);
      });
    }

    function openBarHubModal(barIdx) {
      activeBarHubIdx = barIdx;
      renderBarHubModalContent();
      modalBarHub.classList.remove('hidden');
    }

    function closeBarHubModal() {
      activeBarHubIdx = null;
      modalBarHub.classList.add('hidden');
    }

    function openBarContextMenu(barIdx, clientX, clientY) {
      const lineup = store.state.song.lineup || BandChart.DEFAULT_INSTRUMENTS;
      const actions = [
        {
          label: `🎛️ 開啟第 ${barIdx + 1} 小節編排彈窗...`,
          onClick: () => openBarHubModal(barIdx),
        },
        {
          label: `↵ 在第 ${barIdx + 1} 小節後斷行跳列 (Enter)`,
          onClick: () => toggleRowBreakAtBar(barIdx),
        },
      ];
      if (!IS_IPAD) {
        actions.push(
          {
            label: `▶ 從第 ${barIdx + 1} 小節開始播放`,
            onClick: () => {
              editor.setStartBarIndex(barIdx);
              showToast(`已設定播放起點：第 ${barIdx + 1} 小節`);
            },
          },
          {
            label: '↩ 重設播放起點為第 1 小節',
            onClick: () => editor.setStartBarIndex(0),
          }
        );
      }
      actions.push(
        { sep: true },
        {
          label: `加入 Band In（第 ${barIdx + 1} 小節）`,
          onClick: () => placeInstrumentCueInBar(barIdx, 'Band In', '#047857', 'band-in'),
        },
        {
          label: `加入 Band Out（第 ${barIdx + 1} 小節）`,
          onClick: () => placeInstrumentCueInBar(barIdx, 'Band Out', '#dc2626', 'band-out'),
        }
      );

      contextMenuEl.innerHTML = '';
      actions.forEach((act) => {
        if (act.sep) {
          const sep = document.createElement('div');
          sep.className = 'ctx-sep';
          contextMenuEl.appendChild(sep);
          return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ctx-item';
        btn.textContent = act.label;
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          closeContextMenu();
          act.onClick();
        });
        contextMenuEl.appendChild(btn);
      });

      if (lineup.length > 0) {
        const sep = document.createElement('div');
        sep.className = 'ctx-sep';
        contextMenuEl.appendChild(sep);

        const title = document.createElement('div');
        title.style.cssText = 'padding:3px 10px;font-size:11px;font-weight:700;color:#64748b;';
        title.textContent = `第 ${barIdx + 1} 小節樂器進出`;
        contextMenuEl.appendChild(title);

        lineup.forEach((inst) => {
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 8px;';
          const lbl = document.createElement('span');
          lbl.style.cssText = `font-size:12px;font-weight:700;color:${inst.color}`;
          lbl.textContent = inst.label;
          row.appendChild(lbl);

          const btns = document.createElement('div');
          btns.className = 'btn-group';
          [
            { role: 'in', txt: 'In', label: `${inst.label} In` },
            { role: 'only', txt: 'Only', label: `${inst.label} Only` },
            { role: 'out', txt: 'Out', label: `${inst.label} Out` },
          ].forEach((opt) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'btn btn-xs';
            b.textContent = opt.txt;
            b.addEventListener('click', (ev) => {
              ev.stopPropagation();
              closeContextMenu();
              placeInstrumentCueInBar(barIdx, opt.label, inst.color, opt.role);
            });
            btns.appendChild(b);
          });
          row.appendChild(btns);
          contextMenuEl.appendChild(row);
        });
      }

      const sepRep = document.createElement('div');
      sepRep.className = 'ctx-sep';
      contextMenuEl.appendChild(sepRep);
      appendContextRepeatSection(barIdx, null);

      const barEls = store.getActivePage().elements.filter((el) => isElementInBar(el, barIdx));
      if (barEls.length > 0) {
        const sepCol = document.createElement('div');
        sepCol.className = 'ctx-sep';
        contextMenuEl.appendChild(sepCol);
        appendContextColorSection(barEls[0].color || '#111827', (col) => {
          store.updateElementsBatch(barEls.map((el) => ({ id: el.id, patch: { color: col } })));
          showToast(`已將第 ${barIdx + 1} 小節內元件顏色改為指定色彩`);
        });
      }

      contextMenuEl.classList.remove('hidden');
      const rect = contextMenuEl.getBoundingClientRect();
      const left = Math.min(clientX, window.innerWidth - rect.width - 8);
      const top = Math.min(clientY, window.innerHeight - rect.height - 8);
      contextMenuEl.style.left = `${Math.max(8, left)}px`;
      contextMenuEl.style.top = `${Math.max(8, top)}px`;
    }

    document.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('#context-menu')) {
        closeContextMenu();
      }
    });
    document.getElementById('sheet-stage').addEventListener('scroll', closeContextMenu);

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 2200);
    }

    function escapeHTML(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderColorDots(container, colors, activeColor, onSelect) {
      container.innerHTML = '';
      colors.forEach((c) => {
        const val = typeof c === 'string' ? c : c.value;
        const name = typeof c === 'string' ? c : c.name;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `color-dot ${val === activeColor ? 'is-active' : ''}`;
        btn.style.background = val;
        btn.title = name;
        btn.addEventListener('click', () => onSelect(val));
        container.appendChild(btn);
      });
    }

    function populateKeySelects() {
      const optionsHTML = BandChart.KEYS.map((k) => {
        const label = k === '' ? '調性' : k;
        return `<option value="${escapeHTML(k)}">${escapeHTML(label)}</option>`;
      }).join('');
      topKeySelect.innerHTML = optionsHTML;

      const modKeys = BandChart.KEYS.filter((k) => k !== '');
      modKeySelect.innerHTML = modKeys
        .map((k) => `<option value="${escapeHTML(k)}">Key = ${escapeHTML(k)}</option>`)
        .join('');
    }

    function armPlacement(key, label, template) {
      armedKey = key;
      placingLabel.textContent = `正在放置：${label}`;
      editor.setToolMode('place', template);
      updateArmHighlights();
      if (IS_IPAD && sidebarEl && !document.getElementById('chk-ipad-pin-drawer')?.checked) {
        sidebarEl.classList.remove('is-drawer-open');
        document.body.classList.remove('ipad-drawer-open');
      }
    }

    function updateArmHighlights() {
      document.querySelectorAll('[data-arm-key]').forEach((node) => {
        node.classList.toggle('is-armed', editor.toolMode === 'place' && node.dataset.armKey === armedKey);
      });
    }

    function buildCustomChordLabel() {
      const notation = selChordNotation.value || 'arabic';
      const romanRoots = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
      const rootNum = cbRoot.value || '1';
      const rootStr = notation === 'roman' ? romanRoots[Number(rootNum) - 1] || rootNum : rootNum;
      const acc = cbAcc.value || '';
      const qual = cbQual.value || '';
      let bass = cbBass.value || '';
      if (bass && notation === 'roman') {
        const bNum = bass.slice(1);
        bass = '/' + (romanRoots[Number(bNum) - 1] || bNum);
      }
      return `${acc}${rootStr}${qual}${bass}`;
    }

    function updateChordBuilderPreview() {
      cbPreview.textContent = buildCustomChordLabel();
    }

    function populateChordBuilderSelects() {
      cbRoot.innerHTML = BandChart.CHORD_BUILDER_ROOTS.map((r) => `<option value="${r}">${r} 級</option>`).join('');
      cbQual.innerHTML = BandChart.CHORD_BUILDER_QUALITIES.map(
        (q) => `<option value="${q}">${q === '' ? '大三度' : q}</option>`
      ).join('');
      updateChordBuilderPreview();
    }

    function renderChordChips(container, list, prefix) {
      container.innerHTML = '';
      list.forEach((chordText) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `chord:${prefix}:${chordText}`;
        btn.innerHTML = BandChart.ChordInput?.formatChordHTML
          ? BandChart.ChordInput.formatChordHTML(chordText)
          : chordText;
        btn.addEventListener('click', () => {
          armPlacement(`chord:${prefix}:${chordText}`, `級數和弦「${chordText}」`, {
            type: 'chord',
            text: chordText,
            fontSize: 17,
            color: '#111827',
            bold: true,
          });
        });
        container.appendChild(btn);
      });
    }

    function renderJianpuPalette() {
      const acc = jpAcc.value || '';
      const oct = jpOct.value || '';
      jianpuGrid.innerHTML = '';
      BandChart.JIANPU_DEGREES.forEach((deg) => {
        const isRestOrDash = deg === '0' || deg === '-';
        const token = isRestOrDash ? deg : `${acc}${deg}${oct}`;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'symbol-card';
        card.dataset.armKey = `jp:${token}`;
        card.title = `簡譜音階 ${token}`;
        card.innerHTML = `${BandChart.SVG.renderStandaloneJianpuSVG(token, '#111827')}<span class="symbol-label">${escapeHTML(token)}</span>`;
        card.addEventListener('click', () => {
          armPlacement(`jp:${token}`, `簡譜音階「${token}」`, {
            type: 'jianpu',
            text: token,
            color: '#111827',
            scale: 1,
          });
        });
        jianpuGrid.appendChild(card);
      });
    }

    function renderPaletteSections() {
      // 0. Number Chords & Jianpu
      const notation = selChordNotation.value || 'arabic';
      const chordSet = BandChart.NUMBER_CHORDS[notation] || BandChart.NUMBER_CHORDS.arabic;
      renderChordChips(chordsDiatonicGrid, chordSet.diatonic, notation);
      renderChordChips(chordsCommon7Grid, chordSet.common7, notation);
      renderChordChips(chordsSlashGrid, chordSet.slash, notation);
      renderChordChips(chordsBorrowedGrid, chordSet.borrowed, notation);
      renderJianpuPalette();

      // 1. Preset Section Tags
      presetTagsGrid.innerHTML = '';
      BandChart.DEFAULT_SECTION_TAGS.forEach((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `tag:${tag.id}`;
        btn.style.borderColor = tag.color;
        if (tag.style === 'solid') {
          btn.style.background = tag.color;
          btn.style.color = '#ffffff';
        } else {
          btn.style.color = tag.color;
        }
        btn.textContent = tag.label;
        btn.addEventListener('click', () => {
          armPlacement(`tag:${tag.id}`, `段落「${tag.label}」`, {
            type: 'section',
            text: tag.label,
            color: tag.color,
            style: tag.style,
          });
        });
        presetTagsGrid.appendChild(btn);
      });

      // 1B. Expression / Tempo Feel / Hairpin Tags
      expressionTagsGrid.innerHTML = '';
      BandChart.EXPRESSION_TAGS.forEach((tag) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `expr:${tag.id}`;
        btn.style.borderColor = tag.color;
        btn.style.color = tag.color;
        btn.textContent = tag.label;
        btn.addEventListener('click', () => {
          armPlacement(`expr:${tag.id}`, `記號「${tag.label}」`, { ...tag.tpl });
        });
        expressionTagsGrid.appendChild(btn);
      });

      // Custom Tags
      customTagsGrid.innerHTML = '';
      if (store.state.customTags.length === 0) {
        customTagsGrid.innerHTML = `<span class="section-hint">尚未建立自定義標籤，可於下方新增並另存。</span>`;
      } else {
        store.state.customTags.forEach((tag) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'palette-chip';
          btn.dataset.armKey = `ctag:${tag.id}`;
          btn.style.borderColor = tag.color;
          if (tag.style === 'solid') {
            btn.style.background = tag.color;
            btn.style.color = '#ffffff';
          } else {
            btn.style.color = tag.color;
          }
          btn.innerHTML = `<span>${escapeHTML(tag.label)}</span><span class="chip-del" title="刪除自定義標籤">×</span>`;
          btn.addEventListener('click', (e) => {
            if (e.target.classList.contains('chip-del')) {
              e.stopPropagation();
              store.removeCustomTag(tag.id);
              showToast(`已刪除自定義標籤「${tag.label}」`);
              return;
            }
            armPlacement(`ctag:${tag.id}`, `標籤「${tag.label}」`, {
              type: 'section',
              text: tag.label,
              color: tag.color,
              style: tag.style,
            });
          });
          customTagsGrid.appendChild(btn);
        });
      }

      // 1C. Chord Accidentals (# / b / natural)
      if (accidentalsGrid) {
        accidentalsGrid.innerHTML = '';
        (BandChart.ACCIDENTALS || []).forEach((acc) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'symbol-card';
          card.dataset.armKey = `acc:${acc.id}`;
          card.title = `${acc.label}（選取和弦時直接作用於該和弦，否則點擊譜面和弦套用）`;
          card.innerHTML = `${BandChart.SVG.renderAccidentalSVG(acc.id, '#111827')}<span class="symbol-label">${acc.symbol}</span>`;
          card.addEventListener('click', () => {
            const selectedChords = editor.getSelectedElements().filter((x) => x.type === 'chord');
            if (selectedChords.length > 0 && BandChart.ChordInput?.applyAccidentalToChord) {
              store.pushHistory();
              selectedChords.forEach((c) => {
                const next = BandChart.ChordInput.applyAccidentalToChord(c.text, acc.id);
                if (next !== c.text) {
                  store.updateElement(c.id, { text: next }, false);
                }
              });
              showToast(`已將「${acc.symbol}」套用於已選和弦`);
              return;
            }
            armPlacement(`acc:${acc.id}`, `${acc.label}（點擊譜面上和弦套用）`, {
              type: 'accidental',
              accId: acc.id,
              text: acc.symbol,
              color: '#111827',
              scale: 1,
            });
          });
          accidentalsGrid.appendChild(card);
        });
      }

      // 2. Rests & Rhythm Dots
      restsGrid.innerHTML = '';
      BandChart.REST_TYPES.forEach((r) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'symbol-card';
        card.dataset.armKey = `rest:${r.id}`;
        card.title = r.label;
        card.innerHTML = `${BandChart.SVG.renderRestSVG(r.id, '#111827')}<span class="symbol-label">${r.short}</span>`;
        card.addEventListener('click', () => {
          armPlacement(`rest:${r.id}`, r.label, {
            type: 'rest',
            restId: r.id,
            color: '#111827',
            scale: 1,
          });
        });
        restsGrid.appendChild(card);
      });

      if (rhythmDotsGrid) {
        rhythmDotsGrid.innerHTML = '';
        (BandChart.RHYTHM_DOTS || []).forEach((d) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'symbol-card';
          card.dataset.armKey = `dot:${d.id}`;
          card.title = d.label;
          card.innerHTML = `${BandChart.SVG.renderRhythmDotSVG('#111827')}<span class="symbol-label">${d.short}</span>`;
          card.addEventListener('click', () => {
            armPlacement(`dot:${d.id}`, d.label, {
              type: 'dot',
              color: '#111827',
              scale: 1,
            });
          });
          rhythmDotsGrid.appendChild(card);
        });
      }

      // 3. 16th Syncopation Patterns
      const style = store.state.settings.sixteenthStyle;
      const showNums = store.state.settings.showPatternNumbers;
      sixteenthGrid.innerHTML = '';
      BandChart.SIXTEENTH_PATTERNS.forEach((p) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'symbol-card';
        card.dataset.armKey = `16th:${p.id}`;
        card.title = `${p.label} — ${p.desc}`;
        card.innerHTML = `${BandChart.SVG.renderSixteenthPatternSVG(p.id, {
          color: '#111827',
          notationStyle: style,
          showNumbers: false,
        })}<span class="symbol-label">${p.label}${p.id === '0' ? ' (4分休)' : ''}</span>`;
        card.addEventListener('click', () => {
          armPlacement(`16th:${p.id}`, `16分切分音「${p.label}」`, {
            type: 'sixteenth',
            patternId: p.id,
            color: '#111827',
            scale: 1,
            notationStyle: style,
          });
        });
        sixteenthGrid.appendChild(card);
      });

      // 4. Time Signatures
      timesigGrid.innerHTML = '';
      BandChart.TIME_SIGNATURES.forEach((ts) => {
        const [num, den] = ts.split('/');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `ts:${ts}`;
        btn.textContent = ts;
        btn.addEventListener('click', () => {
          armPlacement(`ts:${ts}`, `拍號 ${ts}`, {
            type: 'timesig',
            numerator: num,
            denominator: den,
            color: '#111827',
            scale: 1,
          });
        });
        timesigGrid.appendChild(btn);
      });

      // 5. Repeat Signs & 1房/2房
      repeatsGrid.innerHTML = '';
      BandChart.REPEAT_SIGNS.forEach((rep) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `rep:${rep.id}`;
        if (rep.icon) {
          btn.innerHTML = `<span>${escapeHTML(rep.label)}</span><span class="chip-svg-icon">${BandChart.SVG.renderRepeatSignSVG(rep.icon, '#111827')}</span>`;
        } else {
          btn.textContent = rep.label;
        }
        btn.addEventListener('click', () => {
          if (rep.id === 'volta-1' || rep.id === 'volta-2' || rep.id === 'volta-custom') {
            const label = rep.id === 'volta-1' ? '1.' : rep.id === 'volta-2' ? '2.' : '3.';
            armPlacement(`rep:${rep.id}`, `${rep.label}`, {
              type: 'volta',
              label,
              spanBars: 1,
              color: '#111827',
            });
          } else if (rep.id === 'skip-bar') {
            armPlacement(`rep:${rep.id}`, `${rep.label}`, {
              type: 'skip-bar',
              spanBars: 1,
              color: '#111827',
            });
          } else {
            armPlacement(`rep:${rep.id}`, rep.label, {
              type: 'repeat',
              signId: rep.id,
              color: '#111827',
            });
          }
        });
        repeatsGrid.appendChild(btn);
      });

      // 6. Quick Modulation Chips
      const quickMods = ['+1 半音', '-1 半音', 'C', 'D', 'Eb', 'E', 'F', 'G', 'A', 'Bb'];
      modQuickGrid.innerHTML = '';
      quickMods.forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `mod:${m}`;
        btn.style.borderColor = '#b45309';
        btn.style.color = '#b45309';
        btn.textContent = `↗ ${m}`;
        btn.addEventListener('click', () => {
          armPlacement(`mod:${m}`, `轉調「${m}」`, {
            type: 'modulation',
            keyText: m,
            color: '#b45309',
          });
        });
        modQuickGrid.appendChild(btn);
      });

      // 7. Band Cues & Configured Project Instruments
      bandCuesGrid.innerHTML = '';
      BandChart.BAND_CUE_TAGS.forEach((cue) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `band:${cue.id}`;
        btn.style.borderColor = cue.color;
        btn.style.color = cue.color;
        btn.textContent = cue.label;
        btn.addEventListener('click', () => {
          armPlacement(`band:${cue.id}`, `全團進出「${cue.label}」`, {
            type: 'instrument',
            text: cue.label,
            color: cue.color,
            cueRole: cue.cueRole,
          });
        });
        bandCuesGrid.appendChild(btn);
      });

      presetInstrumentsGrid.innerHTML = '';
      const lineup = store.state.song.lineup || BandChart.DEFAULT_INSTRUMENTS;
      lineup.forEach((inst) => {
        const displayText = formatInstrumentCueLabel(inst.label, activeInstCueMode);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `inst:${inst.id}:${activeInstCueMode}`;
        btn.style.borderColor = inst.color;
        if (activeInstCueMode === 'only') {
          btn.style.background = inst.color;
          btn.style.color = '#ffffff';
        } else {
          btn.style.color = inst.color;
          if (activeInstCueMode === 'out') btn.style.borderStyle = 'dashed';
        }
        btn.textContent = displayText;
        btn.addEventListener('click', () => {
          const isDrumInst = BandChart.Audio?.normalizeInstrumentKind(inst.label) === 'drum';
          const payload = {
            type: 'instrument',
            text: displayText,
            color: inst.color,
            cueRole: activeInstCueMode,
          };
          if (isDrumInst && activeInstCueMode !== 'out') {
            payload.drumPattern = applyDrumPreset(getDefaultDrumPresetForCue(displayText));
            payload.showDrumNotation = true;
          }
          armPlacement(`inst:${inst.id}:${activeInstCueMode}`, `樂器「${displayText}」`, payload);
        });
        presetInstrumentsGrid.appendChild(btn);
      });

      // Drum Techniques (Crossstick, Snare 2/4, Roll Cymbal)
      drumTechGrid.innerHTML = '';
      (BandChart.DRUM_TECHNIQUES || []).forEach((tech) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'palette-chip';
        btn.dataset.armKey = `dtech:${tech.id}`;
        btn.style.borderColor = tech.color;
        btn.style.color = tech.color;
        btn.textContent = tech.label;
        btn.addEventListener('click', () => {
          const isDrumTech = BandChart.Audio?.normalizeInstrumentKind(tech.label) === 'drum' && !/^roll\s*cymbal$|^rc$/i.test(tech.label);
          const payload = {
            type: 'instrument',
            text: tech.label,
            color: tech.color,
            cueRole: tech.cueRole || 'in',
          };
          if (isDrumTech) {
            payload.drumPattern = applyDrumPreset(getDefaultDrumPresetForCue(tech.label));
            payload.showDrumNotation = true;
          }
          armPlacement(`dtech:${tech.id}`, `鼓手法「${tech.label}」`, payload);
        });
        drumTechGrid.appendChild(btn);
      });

      // Custom Instruments
      customInstrumentsGrid.innerHTML = '';
      if (store.state.customInstruments.length === 0) {
        customInstrumentsGrid.innerHTML = `<span class="section-hint">可於下方新增其他樂器名稱。</span>`;
      } else {
        store.state.customInstruments.forEach((inst) => {
          const displayText = formatInstrumentCueLabel(inst.label, activeInstCueMode);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'palette-chip';
          btn.dataset.armKey = `cinst:${inst.id}:${activeInstCueMode}`;
          btn.style.borderColor = inst.color;
          btn.style.color = inst.color;
          if (activeInstCueMode === 'out') btn.style.borderStyle = 'dashed';
          btn.innerHTML = `<span>${escapeHTML(displayText)}</span><span class="chip-del" title="刪除自定義樂器">×</span>`;
          btn.addEventListener('click', (e) => {
            if (e.target.classList.contains('chip-del')) {
              e.stopPropagation();
              store.removeCustomInstrument(inst.id);
              showToast(`已刪除樂器「${inst.label}」`);
              return;
            }
            armPlacement(`cinst:${inst.id}:${activeInstCueMode}`, `樂器「${displayText}」`, {
              type: 'instrument',
              text: displayText,
              color: inst.color,
              cueRole: activeInstCueMode,
            });
          });
          customInstrumentsGrid.appendChild(btn);
        });
      }

      updateArmHighlights();
    }

    function setRightPanelCollapsed(collapsed) {
      rightPanelCollapsed = Boolean(collapsed);
      if (rightPanelEl) rightPanelEl.classList.toggle('is-collapsed', rightPanelCollapsed);
      if (resizerRight) resizerRight.classList.toggle('hidden', rightPanelCollapsed);
      if (btnToggleRightTop) {
        btnToggleRightTop.classList.toggle('is-active', !rightPanelCollapsed);
        if (!IS_IPAD) btnToggleRightTop.textContent = rightPanelCollapsed ? '屬性 ◂' : '屬性 ▸';
      }
    }

    function setBottomDockCollapsed(collapsed) {
      bottomDockCollapsed = Boolean(collapsed);
      if (bottomDockEl) bottomDockEl.classList.toggle('is-collapsed', bottomDockCollapsed);
      if (resizerBottom) resizerBottom.classList.toggle('hidden', bottomDockCollapsed);
      if (btnToggleBottomTop) {
        btnToggleBottomTop.classList.toggle('is-active', !bottomDockCollapsed);
        if (!IS_IPAD) btnToggleBottomTop.textContent = bottomDockCollapsed ? '編輯區 ▴' : '編輯區 ▾';
      }
      if (btnToggleBottomDock) {
        btnToggleBottomDock.textContent = bottomDockCollapsed ? '▲ 展開編輯視窗' : '▼ 收合編輯視窗';
      }
    }

    function focusBarInDock(barIdx, expand = false) {
      dockReturnBarIdx = null;
      editor.selectedIds.clear();
      editor.activeBarIndex = barIdx;
      editor.selectedBarRange = null;
      if (editor.toolMode !== 'select' && editor.toolMode !== 'bar-select') {
        editor.setToolMode('select');
      } else {
        editor.renderElements();
        updateUI();
      }
      if (expand) {
        if (!IS_IPAD) setRightPanelCollapsed(false);
        setBottomDockCollapsed(false);
      }
    }

    function focusInstrumentInDock(item, options = {}) {
      if (!item) return;
      dockReturnBarIdx = options.returnBarIdx !== undefined ? options.returnBarIdx : null;
      if (editor.toolMode !== 'select') editor.toolMode = 'select';
      editor.activeBarIndex = null;
      editor.selectedBarRange = null;
      editor.selectedIds = new Set([item.id]);
      editor.renderElements();
      if (options.expand !== false) {
        if (!IS_IPAD) setRightPanelCollapsed(false);
        setBottomDockCollapsed(false);
      }
      bottomDockRenderKey = '';
      updateUI();
    }

    function renderRightPanel(selected, activeBar, range, selectedList = []) {
      if (selected && selected.type === 'instrument') {
        const isDrum = normInstKind(selected.text) === 'drum';
        const baseLabel = stripCueSuffix(selected.text) || (isDrum ? 'Dr' : 'Pi');
        const currentRole = detectCueRole(selected);
        rightPanelTitle.textContent = `🎹 樂器屬性（${baseLabel}）`;

        let roleButtonsHtml = [
          { role: 'in', label: 'In (進入)' },
          { role: 'only', label: 'Only' },
          { role: 'out', label: 'Out (收掉)' },
        ]
          .map(
            (opt) =>
              `<button type="button" class="seg-btn rp-inst-role-btn ${currentRole === opt.role ? 'is-active' : ''}" data-role="${opt.role}">${opt.label}</button>`
          )
          .join('');

        rightPanelBody.innerHTML = `
          <div class="rp-card">
            <div class="rp-card-title">
              <span style="color:${escapeHTML(selected.color || '#1e293b')};font-size:14px;">${escapeHTML(selected.text)}</span>
              <span class="badge-muted">${isDrum ? '鼓組' : '旋律樂器'}</span>
            </div>
            <div class="rp-dim-row">
              <span>進出標記</span>
              <div class="segmented-mini">${roleButtonsHtml}</div>
            </div>
            ${
              isDrum
                ? `<label class="toggle-chip" style="justify-content:space-between;width:100%;">
                    <span>🥁 小節內顯示鼓譜</span>
                    <input id="rp-drum-notation-chk" type="checkbox" ${selected.showDrumNotation !== false ? 'checked' : ''} />
                  </label>`
                : ''
            }
            <button id="rp-edit-inst-btn" type="button" class="btn btn-sm btn-primary" style="width:100%;">
              ${isDrum ? '🥁 開啟下方鼓組節奏編輯' : '🎹 開啟下方樂器演奏編輯'}
            </button>
            <div class="btn-group" style="justify-content:space-between;">
              <button id="rp-rename-inst-btn" type="button" class="btn btn-xs">✏️ 改寫標籤</button>
              <button id="rp-del-inst-btn" type="button" class="btn btn-xs btn-danger">🗑️ 刪除標籤</button>
            </div>
            ${
              dockReturnBarIdx !== null
                ? `<button id="rp-return-bar-btn" type="button" class="btn btn-xs" style="width:100%;">← 返回第 ${dockReturnBarIdx + 1} 小節屬性</button>`
                : ''
            }
          </div>
        `;

        rightPanelBody.querySelectorAll('.rp-inst-role-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const role = btn.dataset.role || 'in';
            const nextText = formatInstrumentCueLabel(baseLabel, role);
            store.updateElement(selected.id, { text: nextText, cueRole: role });
          });
        });
        document.getElementById('rp-edit-inst-btn').addEventListener('click', () => {
          setBottomDockCollapsed(false);
          bottomDockRenderKey = '';
          renderBottomDock(selected, null);
        });
        const rpDrumNotChk = document.getElementById('rp-drum-notation-chk');
        if (rpDrumNotChk) {
          rpDrumNotChk.addEventListener('change', () => {
            const patch = { showDrumNotation: rpDrumNotChk.checked };
            if (rpDrumNotChk.checked && !selected.drumPattern) {
              patch.drumPattern = applyDrumPreset(getDefaultDrumPresetForCue(selected.text));
            }
            store.updateElement(selected.id, patch);
          });
        }
        document.getElementById('rp-rename-inst-btn').addEventListener('click', () => {
          editor.openInlineEditExisting(selected);
        });
        document.getElementById('rp-del-inst-btn').addEventListener('click', () => {
          store.deleteElement(selected.id);
        });
        const retBtn = document.getElementById('rp-return-bar-btn');
        if (retBtn) {
          retBtn.addEventListener('click', () => focusBarInDock(dockReturnBarIdx));
        }
        return;
      }

      if (selected && selected.type === 'chord') {
        const chordHtml = BandChart.ChordInput?.formatChordHTML
          ? BandChart.ChordInput.formatChordHTML(selected.text || '1')
          : escapeHTML(selected.text || '1');
        rightPanelTitle.textContent = `🎸 和弦屬性（${selected.text || '1'}）`;
        const layout = BandChart.computePageLayout(store.state.song);
        const ownerBarIdx = BandChart.findNearestBarIndexForCoords(layout, selected.x, selected.y);
        rightPanelBody.innerHTML = `
          <div class="rp-card">
            <div class="rp-card-title">
              <span style="color:${escapeHTML(selected.color || '#111827')};font-size:17px;">${chordHtml}</span>
              <span class="badge-muted">第 ${(ownerBarIdx || 0) + 1} 小節</span>
            </div>
            <div class="rp-dim-row">
              <span>和弦升降</span>
              <div class="btn-group">
                <button type="button" class="btn btn-xs rp-chord-acc-btn" data-acc="flat" title="降記號">♭ 降</button>
                <button type="button" class="btn btn-xs rp-chord-acc-btn" data-acc="natural" title="還原自然音">♮ 還原</button>
                <button type="button" class="btn btn-xs rp-chord-acc-btn" data-acc="sharp" title="升記號">♯ 升</button>
              </div>
            </div>
            ${
              String(selected.text || '').includes('/')
                ? `<div class="rp-dim-row">
                    <span>低音升降</span>
                    <div class="btn-group">
                      <button type="button" class="btn btn-xs rp-bass-acc-btn" data-acc="flat" title="斜線低音降半音">♭</button>
                      <button type="button" class="btn btn-xs rp-bass-acc-btn" data-acc="natural" title="斜線低音還原">♮</button>
                      <button type="button" class="btn btn-xs rp-bass-acc-btn" data-acc="sharp" title="斜線低音升半音">♯</button>
                    </div>
                  </div>`
                : ''
            }
            <div class="btn-group" style="justify-content:space-between;">
              <button id="rp-chord-rhythm-btn" type="button" class="btn btn-xs btn-primary">🎹 拍點節奏</button>
              <button id="rp-rename-chord-btn" type="button" class="btn btn-xs">✏️ 改寫</button>
              <button id="rp-del-chord-btn" type="button" class="btn btn-xs btn-danger">🗑️ 刪除</button>
            </div>
            ${
              ownerBarIdx !== null && ownerBarIdx !== undefined
                ? `<button id="rp-goto-chord-bar-btn" type="button" class="btn btn-xs" style="width:100%;">🎛️ 檢視第 ${ownerBarIdx + 1} 小節</button>`
                : ''
            }
          </div>
        `;
        rightPanelBody.querySelectorAll('.rp-chord-acc-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = BandChart.ChordInput.applyAccidentalToChord(selected.text, btn.dataset.acc);
            store.updateElement(selected.id, { text: next });
            showToast(`和弦升降：${selected.text} → ${next}`);
          });
        });
        rightPanelBody.querySelectorAll('.rp-bass-acc-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = BandChart.ChordInput.applyAccidentalToSlashBass(selected.text, btn.dataset.acc);
            store.updateElement(selected.id, { text: next });
            showToast(`低音升降：${selected.text} → ${next}`);
          });
        });
        document.getElementById('rp-chord-rhythm-btn').addEventListener('click', () => {
          openChordRhythmModal(ownerBarIdx || 0, null);
        });
        document.getElementById('rp-rename-chord-btn').addEventListener('click', () => {
          editor.openInlineEditExisting(selected);
        });
        document.getElementById('rp-del-chord-btn').addEventListener('click', () => {
          store.deleteElement(selected.id);
        });
        const gotoChordBtn = document.getElementById('rp-goto-chord-bar-btn');
        if (gotoChordBtn) {
          gotoChordBtn.addEventListener('click', () => focusBarInDock(ownerBarIdx));
        }
        return;
      }

      if (selected && selected.type === 'volta') {
        const curSpan = Math.max(0.5, Math.min(6, Number(selected.spanBars) || 1));
        const curLabel = String(selected.label || '1.');
        rightPanelTitle.textContent = `🔁 1房 / 2房設定（${curLabel}）`;
        const layout = BandChart.computePageLayout(store.state.song);
        const ownerBarIdx = BandChart.findNearestBarIndexForCoords(layout, selected.x, selected.y);
        const spanPresets = [0.5, 1, 1.5, 2, 3, 4];
        const labelPresets = ['1.', '2.', '3.', '1.2.'];
        rightPanelBody.innerHTML = `
          <div class="rp-card">
            <div class="rp-card-title">
              <span>反覆括號：${escapeHTML(curLabel)}</span>
              <span class="badge-muted">${curSpan} 小節</span>
            </div>
            <div class="rp-dim-row">
              <span>房號</span>
              <div class="segmented-mini">
                ${labelPresets
                  .map(
                    (lbl) =>
                      `<button type="button" class="seg-btn rp-volta-lbl-btn ${curLabel === lbl ? 'is-active' : ''}" data-lbl="${escapeHTML(lbl)}">${escapeHTML(lbl)}</button>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="rp-dim-row">
              <span>寬度</span>
              <div class="btn-group">
                <button id="rp-volta-dec" type="button" class="btn btn-xs" ${curSpan <= 0.5 ? 'disabled' : ''}>−0.5</button>
                <span class="badge-muted">${curSpan} 小節</span>
                <button id="rp-volta-inc" type="button" class="btn btn-xs" ${curSpan >= 6 ? 'disabled' : ''}>+0.5</button>
              </div>
            </div>
            <div class="rp-dim-row">
              <span>快速小節數</span>
              <div class="segmented-mini" style="flex-wrap:wrap;">
                ${spanPresets
                  .map(
                    (n) =>
                      `<button type="button" class="seg-btn rp-volta-span-btn ${curSpan === n ? 'is-active' : ''}" data-span="${n}">${n}拍/bar`.replace('拍/bar', '小節') + `</button>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="hint-text" style="margin:2px 0;">提示：也可直接拖曳樂譜上括號右側把手調整寬度。</div>
            <div class="btn-group" style="justify-content:space-between;">
              <button id="rp-rename-volta-btn" type="button" class="btn btn-xs">✏️ 自訂房號</button>
              <button id="rp-del-volta-btn" type="button" class="btn btn-xs btn-danger">🗑️ 刪除</button>
            </div>
            ${
              ownerBarIdx !== null && ownerBarIdx !== undefined
                ? `<button id="rp-goto-volta-bar-btn" type="button" class="btn btn-xs btn-primary" style="width:100%;">🎛️ 檢視第 ${ownerBarIdx + 1} 小節</button>`
                : ''
            }
          </div>
        `;
        rightPanelBody.querySelectorAll('.rp-volta-lbl-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            store.updateElement(selected.id, { label: btn.dataset.lbl || '1.' });
          });
        });
        rightPanelBody.querySelectorAll('.rp-volta-span-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            store.updateElement(selected.id, { spanBars: Number(btn.dataset.span) || 1 });
          });
        });
        document.getElementById('rp-volta-dec').addEventListener('click', () => {
          const next = Math.max(0.5, Math.round((curSpan - 0.5) * 2) / 2);
          store.updateElement(selected.id, { spanBars: next });
        });
        document.getElementById('rp-volta-inc').addEventListener('click', () => {
          const next = Math.min(6, Math.round((curSpan + 0.5) * 2) / 2);
          store.updateElement(selected.id, { spanBars: next });
        });
        document.getElementById('rp-rename-volta-btn').addEventListener('click', () => {
          editor.openInlineEditExisting(selected);
        });
        document.getElementById('rp-del-volta-btn').addEventListener('click', () => {
          store.deleteElement(selected.id);
        });
        const gotoVoltaBtn = document.getElementById('rp-goto-volta-bar-btn');
        if (gotoVoltaBtn) {
          gotoVoltaBtn.addEventListener('click', () => focusBarInDock(ownerBarIdx));
        }
        return;
      }

      if (!selected && Array.isArray(selectedList) && selectedList.length > 1) {
        const chordCount = selectedList.filter((x) => x.type === 'chord').length;
        rightPanelTitle.textContent = `🎛️ 批次選取（${selectedList.length} 項）`;
        rightPanelBody.innerHTML = `
          <div class="rp-card">
            <div class="rp-card-title">
              <span>已選取 ${selectedList.length} 個元件${chordCount > 0 ? `（含 ${chordCount} 個和弦）` : ''}</span>
            </div>
            <div class="rp-dim-row">
              <span>字體 / 大小</span>
              <div class="btn-group">
                <button id="rp-batch-scale-down" type="button" class="btn btn-xs">A−</button>
                <button id="rp-batch-scale-up" type="button" class="btn btn-xs">A+</button>
              </div>
            </div>
            ${
              chordCount > 0
                ? `<div class="rp-dim-row">
                    <span>和弦升降</span>
                    <div class="btn-group">
                      <button type="button" class="btn btn-xs rp-batch-acc-btn" data-acc="flat">♭</button>
                      <button type="button" class="btn btn-xs rp-batch-acc-btn" data-acc="natural">♮</button>
                      <button type="button" class="btn btn-xs rp-batch-acc-btn" data-acc="sharp">♯</button>
                    </div>
                  </div>`
                : ''
            }
            <div class="btn-group" style="justify-content:space-between;">
              <button id="rp-batch-dup-btn" type="button" class="btn btn-xs">📑 複製</button>
              <button id="rp-batch-del-btn" type="button" class="btn btn-xs btn-danger">🗑️ 刪除所選</button>
            </div>
          </div>
        `;
        document.getElementById('rp-batch-scale-down').addEventListener('click', () => adjustSelectedScale(-1));
        document.getElementById('rp-batch-scale-up').addEventListener('click', () => adjustSelectedScale(1));
        rightPanelBody.querySelectorAll('.rp-batch-acc-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const updates = selectedList
              .filter((x) => x.type === 'chord')
              .map((c) => ({
                id: c.id,
                patch: { text: BandChart.ChordInput.applyAccidentalToChord(c.text, btn.dataset.acc) },
              }));
            if (updates.length > 0) store.updateElementsBatch(updates);
          });
        });
        document.getElementById('rp-batch-dup-btn').addEventListener('click', () => editor.duplicateSelected());
        document.getElementById('rp-batch-del-btn').addEventListener('click', () => editor.deleteSelected());
        return;
      }

      if (selected) {
        rightPanelTitle.textContent = '🎛️ 元件屬性';
        const layout = BandChart.computePageLayout(store.state.song);
        const ownerBarIdx = BandChart.findNearestBarIndexForCoords(layout, selected.x, selected.y);
        rightPanelBody.innerHTML = `
          <div class="rp-card">
            <div class="rp-card-title">
              <span>已選元件：${escapeHTML(selected.text || selected.type)}</span>
            </div>
            <div class="btn-group">
              <button id="rp-del-el-btn" type="button" class="btn btn-xs btn-danger">🗑️ 刪除元件</button>
              ${
                ownerBarIdx !== null && ownerBarIdx !== undefined
                  ? `<button id="rp-goto-bar-btn" type="button" class="btn btn-xs btn-primary">🎛️ 檢視第 ${ownerBarIdx + 1} 小節</button>`
                  : ''
              }
            </div>
          </div>
        `;
        document.getElementById('rp-del-el-btn').addEventListener('click', () => {
          store.deleteElement(selected.id);
        });
        const gotoBtn = document.getElementById('rp-goto-bar-btn');
        if (gotoBtn) {
          gotoBtn.addEventListener('click', () => focusBarInDock(ownerBarIdx));
        }
        return;
      }

      if (activeBar !== null && activeBar !== undefined) {
        const spec = BandChart.getPaperSpec(store.state.song.paperSize || 'A4');
        const specDefaultBars = spec.barsPerRow || 6;
        const globalBarsPerRow = Math.max(1, Math.min(8, Number(store.state.song.gridConfig?.barsPerRow) || specDefaultBars));
        const layout = BandChart.computePageLayout(store.state.song);
        const barObj = layout.bars[activeBar];
        const scopeVal = selGridScope.value === 'global' ? 'global' : 'bar';
        const barsPerRowVal =
          scopeVal === 'global'
            ? globalBarsPerRow
            : barObj
            ? barObj.rowBarsCount || globalBarsPerRow
            : globalBarsPerRow;
        const hUnits =
          scopeVal === 'global'
            ? 4 + (store.state.song.gridConfig?.globalHeightDelta || 0)
            : barObj
            ? barObj.hUnits
            : 4;
        const barHeading =
          range && range.end > range.start
            ? `第 ${range.start + 1}～${range.end + 1} 小節`
            : `第 ${activeBar + 1} 小節`;

        rightPanelTitle.textContent = `🎛️ ${barHeading}`;

        const { eighthChords, allChordEls } = getEighthChordsForBar(activeBar);
        const chordText = eighthChords.filter(Boolean).join(' → ') || '尚未設定和弦';
        const ownerRhythm = allChordEls.find((c) => Array.isArray(c.chordRhythm) && c.chordRhythm.some(Boolean));
        const rhythmSummary = ownerRhythm
          ? `自訂拍點（${ownerRhythm.chordRhythm.filter(Boolean).length} 打點）`
          : '預設拍點';

        rightPanelBody.innerHTML = `
          <div class="rp-card">
            <div class="rp-card-title">
              <span>📐 每列小節數與小節高度</span>
              <div class="segmented-mini">
                <button type="button" class="seg-btn rp-scope-btn ${scopeVal === 'bar' ? 'is-active' : ''}" data-scope="bar">此列</button>
                <button type="button" class="seg-btn rp-scope-btn ${scopeVal === 'global' ? 'is-active' : ''}" data-scope="global">全曲</button>
              </div>
            </div>
            <div class="rp-dim-row">
              <span>每列小節</span>
              <div class="btn-group">
                <button id="rp-w-dec" type="button" class="btn btn-xs" ${barsPerRowVal <= 1 ? 'disabled' : ''}>−</button>
                <strong style="min-width:44px;text-align:center;">${barsPerRowVal}小節</strong>
                <button id="rp-w-inc" type="button" class="btn btn-xs" ${barsPerRowVal >= 8 ? 'disabled' : ''}>+</button>
              </div>
            </div>
            <div class="rp-dim-row">
              <span>小節高度</span>
              <div class="btn-group">
                <button id="rp-h-dec" type="button" class="btn btn-xs">−</button>
                <strong style="min-width:44px;text-align:center;">${hUnits}格</strong>
                <button id="rp-h-inc" type="button" class="btn btn-xs">+</button>
              </div>
            </div>
            <button id="rp-grid-reset" type="button" class="btn btn-xs" style="width:100%;">↩ 重設為紙張預設 (${specDefaultBars}小節 / 4格)</button>
            <div class="btn-group" style="justify-content:space-between;margin-top:4px;">
              <button id="rp-ms-noteinput-btn" type="button" class="btn btn-xs btn-primary">🎼 記譜 (N)</button>
              <button id="rp-ms-rowbreak-btn" type="button" class="btn btn-xs" title="在此小節後斷行跳列，自動平均列寬 (Enter)">↵ 跳列</button>
              <button id="rp-ms-insert-btn" type="button" class="btn btn-xs" title="插入空白小節">➕ 插入</button>
              <button id="rp-ms-delete-btn" type="button" class="btn btn-xs btn-danger" title="刪除並遞補後面小節">✂️ 遞補</button>
            </div>
          </div>

          <div class="rp-card">
            <div class="rp-card-title">
              <span>🎹 和弦與拍點節奏</span>
            </div>
            <div style="font-size:12px;font-weight:700;color:#0f172a;">${escapeHTML(chordText)}</div>
            <div class="section-hint">${escapeHTML(rhythmSummary)}</div>
            <button id="rp-focus-chords-btn" type="button" class="btn btn-xs btn-primary" style="width:100%;">✏️ 在下方編輯和弦與拍點</button>
          </div>

          <div class="rp-card">
            <div class="rp-card-title">
              <span>🥁 樂器編排</span>
              <div class="btn-group">
                <button id="rp-band-in-btn" type="button" class="btn btn-xs">Band In</button>
                <button id="rp-band-out-btn" type="button" class="btn btn-xs">Band Out</button>
              </div>
            </div>
            <div id="rp-inst-list" class="rp-inst-list"></div>
          </div>
        `;

        rightPanelBody.querySelectorAll('.rp-scope-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            selGridScope.value = btn.dataset.scope === 'global' ? 'global' : 'bar';
            updateUI();
          });
        });
        const targetRange = range || { start: activeBar, end: activeBar };
        document.getElementById('rp-w-dec').addEventListener('click', () => adjustGridUnits(selGridScope.value, 'w', -1, targetRange));
        document.getElementById('rp-w-inc').addEventListener('click', () => adjustGridUnits(selGridScope.value, 'w', 1, targetRange));
        document.getElementById('rp-h-dec').addEventListener('click', () => adjustGridUnits(selGridScope.value, 'h', -1, targetRange));
        document.getElementById('rp-h-inc').addEventListener('click', () => adjustGridUnits(selGridScope.value, 'h', 1, targetRange));
        document.getElementById('rp-grid-reset').addEventListener('click', () => btnGridReset.click());
        document.getElementById('rp-ms-noteinput-btn')?.addEventListener('click', () => enterMuseScoreModeAtBar(activeBar, 0));
        document.getElementById('rp-ms-rowbreak-btn')?.addEventListener('click', () => toggleRowBreakAtBar(activeBar));
        document.getElementById('rp-ms-insert-btn')?.addEventListener('click', () => {
          store.shiftBarsFromIndex(activeBar, 1);
          showToast(`已於第 ${activeBar + 1} 小節插入 1 個空白小節`);
        });
        document.getElementById('rp-ms-delete-btn')?.addEventListener('click', () => {
          const span = targetRange ? Math.max(1, targetRange.end - targetRange.start + 1) : 1;
          store.shiftBarsFromIndex(targetRange ? targetRange.start : activeBar, -span);
          showToast(`已刪除第 ${(targetRange ? targetRange.start : activeBar) + 1} 小節起 ${span} 小節並遞補`);
        });
        document.getElementById('rp-focus-chords-btn').addEventListener('click', () => {
          setBottomDockCollapsed(false);
          bottomDockRenderKey = '';
          renderBottomDock(null, activeBar);
          const firstInput = bottomDockBody.querySelector('.dock-cr-chord-input');
          if (firstInput) {
            firstInput.focus();
            firstInput.select();
          }
        });
        document.getElementById('rp-band-in-btn').addEventListener('click', () => {
          placeInstrumentCueInBar(activeBar, 'Band In', '#047857', 'band-in');
        });
        document.getElementById('rp-band-out-btn').addEventListener('click', () => {
          placeInstrumentCueInBar(activeBar, 'Band Out', '#dc2626', 'band-out');
        });

        const rpInstList = document.getElementById('rp-inst-list');
        getBarInstrumentStates(activeBar).forEach((entry) => {
          const { inst, matched, contEntry, currentRole, isDrum, activeMelMode, activeCompPat, activeMelPat, hasCustom } = entry;
          const row = document.createElement('div');
          row.className = 'rp-inst-item';

          const top = document.createElement('div');
          top.className = 'rp-inst-top';
          const lbl = document.createElement('strong');
          lbl.style.fontSize = '12.5px';
          lbl.style.color = inst.color;
          lbl.textContent = inst.label;
          top.appendChild(lbl);

          if (!matched && contEntry && contEntry.inherited) {
            const cSpan = document.createElement('span');
            cSpan.className = 'inst-cont-badge';
            cSpan.textContent = `持續自第${contEntry.enteredBarIdx + 1}小節`;
            top.appendChild(cSpan);
          } else if (hasCustom) {
            const cSpan = document.createElement('span');
            cSpan.className = 'section-hint';
            cSpan.textContent = isDrum
              ? '已編鼓組'
              : activeMelMode === 'chord' || (activeCompPat && !activeMelPat)
              ? '按壓和弦'
              : '旋律線';
            top.appendChild(cSpan);
          }

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'btn btn-xs btn-primary';
          editBtn.textContent = '編輯 →';
          editBtn.addEventListener('click', () => {
            const targetEl = ensureInstrumentCueForEdit(activeBar, entry);
            focusInstrumentInDock(targetEl, { returnBarIdx: activeBar, expand: true });
          });
          top.appendChild(editBtn);

          const seg = document.createElement('div');
          seg.className = 'segmented-mini';
          [
            { role: 'none', label: '無' },
            { role: 'in', label: 'In' },
            { role: 'only', label: 'Only' },
            { role: 'out', label: 'Out' },
          ].forEach((opt) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `seg-btn ${currentRole === opt.role ? 'is-active' : ''}`;
            btn.textContent = opt.label;
            btn.addEventListener('click', () => {
              if (opt.role === 'none') {
                if (matched) store.deleteElement(matched.id);
              } else {
                const nextText = formatInstrumentCueLabel(inst.label, opt.role);
                if (matched) {
                  store.updateElement(matched.id, { text: nextText, cueRole: opt.role, color: inst.color });
                } else {
                  placeInstrumentCueInBar(activeBar, nextText, inst.color, opt.role);
                }
              }
            });
            seg.appendChild(btn);
          });

          row.appendChild(top);
          row.appendChild(seg);
          rpInstList.appendChild(row);
        });
        return;
      }

      rightPanelTitle.textContent = '🎛️ 屬性視窗';
      rightPanelBody.innerHTML = `
        <div class="rp-card">
          <div class="rp-card-title"><span>尚未選取小節或樂器</span></div>
          <p class="section-hint" style="margin:0;">• 點選譜面<strong>小節</strong>：可調整小節寬高、編輯和弦與安排各樂器進出。</p>
          <p class="section-hint" style="margin:0;">• 點選譜面<strong>樂器標籤</strong>：可切換 In / Only / Out 或於下方開啟編輯器。</p>
        </div>
      `;
    }

    function renderBottomDock(selected, activeBar) {
      // Preserve live focus inside inputs while typing
      const activeEl = document.activeElement;

      if (selected && selected.type === 'instrument') {
        const isDrum = normInstKind(selected.text) === 'drum';
        if (isDrum) {
          if (dockDrumTargetId !== selected.id) {
            dockDrumTargetId = selected.id;
            const split = createDefaultSplit32();
            if (selected.drumPattern) {
              BandChart.DRUM_KIT_PIECES.forEach((piece) => {
                if (Array.isArray(selected.drumPattern[piece.id])) {
                  const pSplit = deriveSplit32FromPattern(normalizeTo32(selected.drumPattern[piece.id], false));
                  for (let s = 0; s < 16; s++) if (pSplit[s]) split[s] = true;
                }
              });
            }
            dockDrumSplit32 = split;
            const autoLbl = formatDrumCueLabel(selected.drumPattern || applyDrumPreset('rock'));
            const curT = String(selected.text || 'Dr').trim();
            dockDrumCueEditedManually = curT !== 'Dr' && /^dr\s*:/i.test(curT) && curT !== autoLbl;
          }

          if (activeEl && activeEl.id === 'dock-drum-cue-input') return;

          const drumPat = createEmptyDrumPattern();
          if (selected.drumPattern && typeof selected.drumPattern === 'object') {
            BandChart.DRUM_KIT_PIECES.forEach((piece) => {
              if (Array.isArray(selected.drumPattern[piece.id])) {
                drumPat[piece.id] = normalizeTo32(selected.drumPattern[piece.id], false);
              }
            });
          } else {
            Object.assign(drumPat, applyDrumPreset(getDefaultDrumPresetForCue(selected.text)));
          }

          const curText = String(selected.text || 'Dr').trim();
          const hasExplicitLabel = curText !== 'Dr' && /^dr\s*:/i.test(curText);
          const autoCueText = formatDrumCueLabel(drumPat);
          const kitMode = getDrumSoundMode();

          bottomDockTitle.textContent = `🥁 鼓組節奏編輯（${selected.text || 'Dr'}）`;
          bottomDockSubtitle.textContent = '預設 16 分音符，點拍點字切 32 分；可切換 CrossStick 範本與真實／電子鼓音色';

          bottomDockToolbar.innerHTML = `
            ${dockReturnBarIdx !== null ? `<button type="button" id="dock-back-bar-btn" class="btn btn-xs">← 第 ${dockReturnBarIdx + 1} 小節</button>` : ''}
            <button type="button" class="btn btn-xs dock-drum-preset" data-preset="rock">搖滾</button>
            <button type="button" class="btn btn-xs dock-drum-preset" data-preset="worship">敬拜</button>
            <button type="button" class="btn btn-xs dock-drum-preset" data-preset="crossstick">CrossStick</button>
            <button type="button" class="btn btn-xs dock-drum-preset" data-preset="four">四四拍</button>
            <button type="button" class="btn btn-xs dock-drum-preset" data-preset="fill">過門</button>
            <div id="dock-drum-kit-switch" class="segmented-mini" role="group" aria-label="鼓組音色">
              <button type="button" class="seg-btn ${kitMode === 'electronic' ? 'is-active' : ''}" data-kit="electronic">電子鼓</button>
              <button type="button" class="seg-btn ${kitMode === 'acoustic' ? 'is-active' : ''}" data-kit="acoustic">真實鼓組</button>
            </div>
            <label class="toggle-chip" style="padding:2px 6px;font-size:11px;">
              <input id="dock-chk-drum-notation" type="checkbox" ${selected.showDrumNotation !== false ? 'checked' : ''} />
              <span>顯示鼓譜</span>
            </label>
            <label class="toggle-chip" style="padding:2px 6px;font-size:11px;">
              <input id="dock-chk-drum-cue" type="checkbox" ${hasExplicitLabel || curText === 'Dr' ? 'checked' : ''} />
              <span>摘要字</span>
            </label>
            <input id="dock-drum-cue-input" class="input-compact" style="width:140px;" value="${escapeHTML(hasExplicitLabel ? curText : autoCueText)}" placeholder="Dr : Snare 2,4" />
            ${IS_IPAD ? '' : '<button type="button" id="dock-drum-preview" class="btn btn-xs btn-primary">▶ 試聽鼓組</button>'}
          `;

          bottomDockBody.innerHTML = `<div id="dock-drum-grid-wrap">${buildDrumGridHTML(drumPat, dockDrumSplit32)}</div>`;
          bottomDockRenderKey = `drum:${selected.id}`;

          const backBtn = document.getElementById('dock-back-bar-btn');
          if (backBtn) backBtn.addEventListener('click', () => focusBarInDock(dockReturnBarIdx));

          document.getElementById('dock-drum-kit-switch')?.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => setDrumSoundMode(btn.dataset.kit));
          });

          const chkDrumNot = document.getElementById('dock-chk-drum-notation');
          const chkCue = document.getElementById('dock-chk-drum-cue');
          const inpCue = document.getElementById('dock-drum-cue-input');

          const commitDrum = (nextPat, recHistory = true) => {
            const patch = {
              drumPattern: JSON.parse(JSON.stringify(nextPat)),
              showDrumNotation: chkDrumNot ? chkDrumNot.checked : true,
            };
            if (chkCue.checked) {
              if (!dockDrumCueEditedManually) {
                inpCue.value = formatDrumCueLabel(nextPat);
              }
              patch.text = inpCue.value.trim() || 'Dr';
            } else {
              patch.text = 'Dr';
            }
            store.updateElement(selected.id, patch, recHistory);
          };

          if (chkDrumNot) {
            chkDrumNot.addEventListener('change', () => {
              store.updateElement(selected.id, {
                showDrumNotation: chkDrumNot.checked,
                drumPattern: JSON.parse(JSON.stringify(drumPat)),
              });
            });
          }

          inpCue.addEventListener('input', () => {
            dockDrumCueEditedManually = true;
            if (chkCue.checked && inpCue.value.trim()) {
              store.updateElement(selected.id, { text: inpCue.value.trim(), drumPattern: JSON.parse(JSON.stringify(drumPat)) }, false);
            }
          });
          chkCue.addEventListener('change', () => commitDrum(drumPat, true));

          bottomDockToolbar.querySelectorAll('.dock-drum-preset').forEach((btn) => {
            btn.addEventListener('click', () => {
              dockDrumCueEditedManually = false;
              dockDrumSplit32 = createDefaultSplit32();
              commitDrum(applyDrumPreset(btn.dataset.preset), true);
            });
          });
          document.getElementById('dock-drum-preview')?.addEventListener('click', () => {
            audio.ensureContext();
            audio.previewDrumPattern(drumPat, store.state.song.tempo);
          });
          document.getElementById('dock-drum-grid-wrap').addEventListener('click', (e) => {
            const stepBtn = e.target.closest('.seq-step-btn');
            if (stepBtn) {
              const slot = Number(stepBtn.dataset.slot);
              dockDrumSplit32[slot] = !dockDrumSplit32[slot];
              document.getElementById('dock-drum-grid-wrap').innerHTML = buildDrumGridHTML(drumPat, dockDrumSplit32);
              return;
            }
            const cell = e.target.closest('.seq-cell');
            if (!cell) return;
            const pieceId = cell.dataset.piece;
            const step = Number(cell.dataset.step);
            const nextPat = JSON.parse(JSON.stringify(drumPat));
            nextPat[pieceId][step] = !nextPat[pieceId][step];
            if (nextPat[pieceId][step]) {
              const ctx = audio.ensureContext();
              if (ctx) audio.playDrum(pieceId, ctx.currentTime + 0.005, 0.65);
            }
            commitDrum(nextPat, true);
          });
          return;
        }

        // Melodic / Chord-Comp Instrument in Bottom Dock
        const melPat = normalizeTo32(selected.melodyPattern, null);
        const hasCompInit = Array.isArray(selected.chordCompPattern);
        const compPat = hasCompInit ? normalizeTo32(selected.chordCompPattern, false) : applyChordCompPreset('sustain');
        const melMode =
          selected.melodyMode === 'chord' || selected.melodyMode === 'melody'
            ? selected.melodyMode
            : hasCompInit && !melPat.some(Boolean)
            ? 'chord'
            : 'melody';

        if (dockMelodyTargetId !== selected.id) {
          dockMelodyTargetId = selected.id;
          dockMelodySplit32 = deriveSplit32FromPattern(melPat);
          dockMelodyCompSplit32 = hasCompInit ? deriveSplit32FromPattern(compPat) : createDefaultSplit32();
          dockMelodyActiveStep = 0;
          const firstNote = melPat.find((t) => t && t !== '-' && t !== '0');
          if (firstNote && BandChart.SVG?.parseJianpuToken) {
            dockMelodyOctShift = BandChart.SVG.parseJianpuToken(firstNote)?.octave || 0;
          } else {
            dockMelodyOctShift = 0;
          }
        }

        bottomDockTitle.textContent = `🎹 樂器演奏編輯（${selected.text || 'Pi'}）`;
        bottomDockSubtitle.textContent =
          melMode === 'chord'
            ? '按壓和弦：單點為短音、按住向右拖曳（或 Shift+點擊）可拉長音條；點拍點字切 32 分'
            : '卓著簡譜旋律線：「—」延音、「0」休止、下方底線自動標示 8/16/32 分（點拍點字切 32 分）';

        const presetHtml =
          melMode === 'chord'
            ? `
              <button type="button" class="btn btn-xs dock-comp-preset" data-preset="sustain">整小節長音</button>
              <button type="button" class="btn btn-xs dock-comp-preset" data-preset="halves">二分長音</button>
              <button type="button" class="btn btn-xs dock-comp-preset" data-preset="quarters">四分</button>
              <button type="button" class="btn btn-xs dock-comp-preset" data-preset="eighths">八分</button>
              <button type="button" class="btn btn-xs dock-comp-preset" data-preset="push">切分</button>
              <button type="button" class="btn btn-xs dock-comp-preset" data-preset="clear">清空</button>
            `
            : `
              <button type="button" class="btn btn-xs dock-mel-preset" data-preset="arp">分解和弦</button>
              <button type="button" class="btn btn-xs dock-mel-preset" data-preset="scale">音階</button>
              <button type="button" class="btn btn-xs dock-mel-preset" data-preset="half-notes">卓著二分(1 - 5 -)</button>
              <button type="button" class="btn btn-xs dock-mel-preset" data-preset="clear">清空</button>
            `;

        bottomDockToolbar.innerHTML = `
          ${dockReturnBarIdx !== null ? `<button type="button" id="dock-back-bar-btn" class="btn btn-xs">← 第 ${dockReturnBarIdx + 1} 小節</button>` : ''}
          <div id="dock-mel-mode-switch" class="segmented-mini">
            <button type="button" class="seg-btn ${melMode === 'chord' ? 'is-active' : ''}" data-melmode="chord">🎹 按壓和弦</button>
            <button type="button" class="seg-btn ${melMode === 'melody' ? 'is-active' : ''}" data-melmode="melody">🎼 彈旋律線</button>
          </div>
          ${presetHtml}
          ${IS_IPAD ? '' : '<button type="button" id="dock-mel-preview" class="btn btn-xs btn-primary">▶ 試聽</button>'}
        `;

        const dockZhuozhuoHtml =
          melMode === 'melody'
            ? `<div class="zhuozhuo-preview-bar"><span>卓著簡譜預覽</span>${BandChart.SVG.renderZhuozhuoBarMelodySVG(melPat, {
                width: 240,
                height: 30,
                fontSize: 12,
                color: selected.color || '#1c4e5e',
              })}</div>`
            : '';

        bottomDockBody.innerHTML = `${dockZhuozhuoHtml}<div id="dock-mel-grid-wrap">${
          melMode === 'chord'
            ? buildChordCompGridHTML(compPat, dockMelodyCompSplit32)
            : buildMelodyNotesGridHTML(melPat, dockMelodySplit32, dockMelodyOctShift, dockMelodyActiveStep)
        }</div>`;
        bottomDockRenderKey = `mel:${selected.id}:${melMode}`;

        const backBtn = document.getElementById('dock-back-bar-btn');
        if (backBtn) backBtn.addEventListener('click', () => focusBarInDock(dockReturnBarIdx));

        bottomDockToolbar.querySelectorAll('#dock-mel-mode-switch .seg-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextMode = btn.dataset.melmode || 'melody';
            if (nextMode === 'chord') {
              store.updateElement(selected.id, {
                melodyMode: 'chord',
                chordCompPattern: compPat.some(Boolean) ? [...compPat] : applyChordCompPreset('sustain'),
              });
            } else {
              store.updateElement(selected.id, { melodyMode: 'melody', melodyPattern: [...melPat] });
            }
          });
        });

        bottomDockToolbar.querySelectorAll('.dock-comp-preset').forEach((btn) => {
          btn.addEventListener('click', () => {
            dockMelodyCompSplit32 = createDefaultSplit32();
            store.updateElement(selected.id, {
              melodyMode: 'chord',
              chordCompPattern: applyChordCompPreset(btn.dataset.preset),
            });
          });
        });

        bottomDockToolbar.querySelectorAll('.dock-mel-preset').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = new Array(32).fill(null);
            if (btn.dataset.preset === 'arp') {
              p[0] = '1'; p[4] = '5'; p[8] = "1'"; p[12] = '5';
              p[16] = '1'; p[20] = '5'; p[24] = "1'"; p[28] = '5';
            } else if (btn.dataset.preset === 'scale') {
              ['1', '2', '3', '4', '5', '6', '7', "1'"].forEach((n, idx) => (p[idx * 4] = n));
            } else if (btn.dataset.preset === 'half-notes') {
              p[0] = '1'; p[8] = '-'; p[16] = '5'; p[24] = '-';
            }
            dockMelodySplit32 = createDefaultSplit32();
            store.updateElement(selected.id, { melodyMode: 'melody', melodyPattern: p });
          });
        });

        document.getElementById('dock-mel-preview')?.addEventListener('click', () => {
          audio.ensureContext();
          const instKind = normInstKind(selected.text) || 'piano';
          if (melMode === 'chord') {
            const layout = BandChart.computePageLayout(store.state.song);
            const barIdx = BandChart.findNearestBarIndexForCoords(layout, selected.x, selected.y);
            const { eighthChords } = getEighthChordsForBar(barIdx);
            const pat = compPat.some(Boolean) ? compPat : applyChordCompPreset('sustain');
            audio.previewChordRhythmPattern(eighthChords, pat, store.state.song.key, store.state.song.tempo, instKind);
          } else {
            audio.previewMelodyPattern(melPat, store.state.song.key, store.state.song.tempo, instKind);
          }
        });

        const dockMelGridWrap = document.getElementById('dock-mel-grid-wrap');
        if (melMode === 'chord') {
          dockMelGridWrap.addEventListener('pointerdown', (e) => {
            handleChordCompPointerDown(
              e,
              dockMelGridWrap,
              () => compPat,
              (nextComp) => store.updateElement(selected.id, { melodyMode: 'chord', chordCompPattern: nextComp })
            );
          });
        }

        dockMelGridWrap.addEventListener('click', (e) => {
          const decBtn = e.target.closest('.mel-pos-dec');
          if (decBtn && melMode === 'melody') {
            dockMelodyOctShift = Math.max(-2, dockMelodyOctShift - 1);
            dockMelGridWrap.innerHTML = buildMelodyNotesGridHTML(melPat, dockMelodySplit32, dockMelodyOctShift, dockMelodyActiveStep);
            return;
          }
          const incBtn = e.target.closest('.mel-pos-inc');
          if (incBtn && melMode === 'melody') {
            dockMelodyOctShift = Math.min(2, dockMelodyOctShift + 1);
            dockMelGridWrap.innerHTML = buildMelodyNotesGridHTML(melPat, dockMelodySplit32, dockMelodyOctShift, dockMelodyActiveStep);
            return;
          }
          const keyBtn = e.target.closest('.piano-key[data-key-note]');
          if (keyBtn && melMode === 'melody') {
            const noteToken = keyBtn.dataset.keyNote;
            const nextMel = [...melPat];
            const slotIdx = Math.floor(dockMelodyActiveStep / 2);
            const adv = dockMelodySplit32[slotIdx] ? 1 : 2;
            nextMel[dockMelodyActiveStep] = noteToken;
            dockMelodyActiveStep = (dockMelodyActiveStep + adv) % 32;
            const instKind = normInstKind(selected.text) || 'piano';
            if (noteToken !== '-' && noteToken !== '0') {
              audio.auditionJianpu(noteToken, store.state.song.key, instKind);
            }
            store.updateElement(selected.id, { melodyMode: 'melody', melodyPattern: nextMel });
            return;
          }
          const stepBtn = e.target.closest('.seq-step-btn');
          if (stepBtn) {
            const slot = Number(stepBtn.dataset.slot);
            if (melMode === 'chord') {
              dockMelodyCompSplit32[slot] = !dockMelodyCompSplit32[slot];
              dockMelGridWrap.innerHTML = buildChordCompGridHTML(compPat, dockMelodyCompSplit32);
            } else {
              dockMelodySplit32[slot] = !dockMelodySplit32[slot];
              dockMelodyActiveStep = slot * 2;
              dockMelGridWrap.innerHTML = buildMelodyNotesGridHTML(melPat, dockMelodySplit32, dockMelodyOctShift, dockMelodyActiveStep);
            }
            return;
          }
          const cell = e.target.closest('.seq-cell');
          if (!cell || melMode === 'chord') return;
          const step = Number(cell.dataset.step);
          const noteToken = cell.dataset.note;
          dockMelodyActiveStep = step;
          const nextMel = [...melPat];
          nextMel[step] = nextMel[step] === noteToken ? null : noteToken;
          if (nextMel[step]) {
            const instKind = normInstKind(selected.text) || 'piano';
            audio.auditionJianpu(noteToken, store.state.song.key, instKind);
          }
          store.updateElement(selected.id, { melodyMode: 'melody', melodyPattern: nextMel });
        });
        return;
      }

      if (activeBar !== null && activeBar !== undefined) {
        const chordSubdiv = store.state.settings.chordGridSubdiv === 16 ? 16 : 8;
        const { slotChords, allChordEls } = getChordSlotsForBar(activeBar, chordSubdiv);
        const owner = allChordEls.find((c) => Array.isArray(c.chordRhythm) && c.chordRhythm.some(Boolean));
        const currentRhythm = owner ? normalizeTo32(owner.chordRhythm, false) : applyChordRhythmPreset('quarters');
        const hasSavedCustomRhythm = Boolean(owner);

        if (dockChordBarIdx !== activeBar) {
          dockChordBarIdx = activeBar;
          dockSelectedChordSlot = 0;
          dockChordSplit32 = owner ? deriveSplit32FromPattern(currentRhythm) : createDefaultSplit32();
        }
        dockSelectedChordSlot = Math.max(0, Math.min(chordSubdiv - 1, dockSelectedChordSlot));

        // Preserve input focus while editing the chord boxes in this same bar
        if (activeEl && activeEl.classList.contains('dock-cr-chord-input') && bottomDockRenderKey === `bar:${activeBar}:${chordSubdiv}`) {
          return;
        }

        bottomDockTitle.textContent = `🎹 第 ${activeBar + 1} 小節 — 和弦與編排`;
        bottomDockSubtitle.textContent = IS_IPAD
          ? `目前為 ${chordSubdiv} 分拍點格線：點拍點後直接點下方級數即可填入`
          : `${chordSubdiv} 分音符拍點和弦 ＋ 16/32 分節奏打點即時同步到譜面`;

        bottomDockToolbar.innerHTML = `
          <div id="dock-subdiv-switch" class="segmented-mini" title="切換 8 分或 16 分切分拍點位置">
            <button type="button" class="seg-btn ${chordSubdiv === 8 ? 'is-active' : ''}" data-subdiv="8">8分拍</button>
            <button type="button" class="seg-btn ${chordSubdiv === 16 ? 'is-active' : ''}" data-subdiv="16">16分切分</button>
          </div>
          ${IS_IPAD ? `<button type="button" id="dock-ipad-row-break" class="btn btn-xs">↵ 跳列</button><button type="button" id="dock-ipad-copy-bar" class="btn btn-xs">📋 複製</button><button type="button" id="dock-ipad-paste-bar" class="btn btn-xs" ${barClipboard ? '' : 'disabled'}>📌 貼上</button><button type="button" id="dock-ipad-hub-btn" class="btn btn-xs btn-primary">🎛️ 本小節樂器/鼓組</button>` : ''}
          <button type="button" class="btn btn-xs dock-cr-preset" data-preset="quarters">四分拍點</button>
          <button type="button" class="btn btn-xs dock-cr-preset" data-preset="eighths">八分拍點</button>
          <button type="button" class="btn btn-xs dock-cr-preset" data-preset="push">切分推拍</button>
          <button type="button" id="dock-cr-clear" class="btn btn-xs">重設預設</button>
          ${IS_IPAD ? '' : '<button type="button" id="dock-cr-preview" class="btn btn-xs btn-primary">▶ 試聽此小節和弦</button>'}
        `;

        const slotLabels =
          chordSubdiv === 16
            ? ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a']
            : ['1', '&', '2', '&', '3', '&', '4', '&'];
        const stripCellsHtml = slotLabels
          .map(
            (lbl, idx) =>
              `<label class="cr-chord-cell ${IS_IPAD && idx === dockSelectedChordSlot ? 'is-selected-slot' : ''}" data-slot-idx="${idx}"><span>${lbl}</span><input class="dock-cr-chord-input" data-idx="${idx}" type="text" value="${escapeHTML(slotChords[idx] || '')}" placeholder="和弦" /></label>`
          )
          .join('');

        let ipadQuickPadHtml = '';
        if (IS_IPAD) {
          const isRoman = selChordNotation?.value === 'roman';
          const mainChords = isRoman
            ? ['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'VIIm7b5', 'I/III', 'IV/V', 'Vsus4']
            : ['1', '2m', '3m', '4', '5', '6m', '7m7b5', '1/3', '4/5', '5sus4'];
          const modChips = ['maj7', 'm7', '7', 'sus4', 'add9', '#', 'b', '/1', '/3', '/5', '/7'];
          const secTags = [
            { label: 'Intro', color: '#0f172a', style: 'solid' },
            { label: 'Verse', color: '#111827', style: 'outline' },
            { label: 'Pre-Chorus', color: '#0369a1', style: 'outline' },
            { label: 'Chorus', color: '#1d4ed8', style: 'solid' },
            { label: 'Bridge', color: '#7c3aed', style: 'outline' },
            { label: 'Outro', color: '#0f172a', style: 'outline' },
          ];
          ipadQuickPadHtml = `
            <div id="ipad-quick-chord-pad" class="ipad-quick-chord-pad">
              <div class="ipad-pad-row">
                <span class="ipad-pad-label">一鍵填入第 ${slotLabels[dockSelectedChordSlot]} 拍：</span>
                ${mainChords.map((ch) => `<button type="button" class="ipad-chord-key" data-ipad-chord="${escapeHTML(ch)}">${BandChart.ChordInput ? BandChart.ChordInput.formatChordHTML(ch) : escapeHTML(ch)}</button>`).join('')}
                <button type="button" class="ipad-chord-key is-clear" data-ipad-clear-slot="1">⌫ 清此拍</button>
              </div>
              <div class="ipad-pad-row">
                <span class="ipad-pad-label">變化 / 轉位：</span>
                ${modChips.map((mod) => `<button type="button" class="ipad-chord-key is-mod" data-ipad-mod="${escapeHTML(mod)}">${escapeHTML(mod)}</button>`).join('')}
                <span class="ipad-pad-label" style="margin-left:6px;">段落標籤：</span>
                ${secTags.map((t) => `<button type="button" class="ipad-chord-key is-tag" data-ipad-tag="${escapeHTML(t.label)}" data-color="${t.color}" data-style="${t.style}">${escapeHTML(t.label)}</button>`).join('')}
              </div>
            </div>
          `;
        }

        bottomDockBody.innerHTML = `
          ${ipadQuickPadHtml}
          <div class="cr-chords-strip">
            <div class="cr-chords-label">小節頂端 ${chordSubdiv} 分音符拍點和弦（${IS_IPAD ? '點格子選拍點或切分位置，再點上方按鈕' : '直接輸入即時套用'}）：</div>
            <div class="cr-chords-grid ${chordSubdiv === 16 ? 'is-subdiv-16' : ''}">${stripCellsHtml}</div>
          </div>
          <div id="dock-cr-grid-wrap">${buildSingleTrackGridHTML('和弦彈奏點', '刷弦 / 切分打點', currentRhythm, dockChordSplit32)}</div>
        `;
        bottomDockRenderKey = `bar:${activeBar}:${chordSubdiv}`;

        document.getElementById('dock-subdiv-switch')?.querySelectorAll('.seg-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextSub = Number(btn.dataset.subdiv) === 16 ? 16 : 8;
            BandChart._chordGridSubdiv = nextSub;
            store.setSetting('chordGridSubdiv', nextSub);
          });
        });

        const chordInputEls = Array.from(bottomDockBody.querySelectorAll('.dock-cr-chord-input'));
        const readChordInputs = () =>
          chordInputEls.map((inp) => {
            const v = inp.value.trim();
            if (!v) return '';
            if (BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(v)) return '';
            return BandChart.ChordInput ? BandChart.ChordInput.normalizeChordText(v) : v;
          });

        if (IS_IPAD) {
          const syncPadSlotHighlight = (idx) => {
            dockSelectedChordSlot = Math.max(0, Math.min(chordSubdiv - 1, idx));
            bottomDockBody.querySelectorAll('.cr-chord-cell').forEach((cell) => {
              cell.classList.toggle('is-selected-slot', Number(cell.dataset.slotIdx) === dockSelectedChordSlot);
            });
            const lbl = bottomDockBody.querySelector('#ipad-quick-chord-pad .ipad-pad-label');
            if (lbl) lbl.textContent = `一鍵填入第 ${slotLabels[dockSelectedChordSlot]} 拍：`;
          };

          bottomDockBody.querySelectorAll('.cr-chord-cell').forEach((cell) => {
            cell.addEventListener('pointerdown', () => {
              syncPadSlotHighlight(Number(cell.dataset.slotIdx));
            });
          });

          document.getElementById('dock-ipad-row-break')?.addEventListener('click', () => toggleRowBreakAtBar(activeBar));
          document.getElementById('dock-ipad-copy-bar')?.addEventListener('click', () => copyBarRangeToClipboard(activeBar, activeBar));
          document.getElementById('dock-ipad-paste-bar')?.addEventListener('click', () => pasteClipboardToBar(activeBar));
          document.getElementById('dock-ipad-hub-btn')?.addEventListener('click', () => openBarHubModal(activeBar));

          bottomDockBody.querySelectorAll('[data-ipad-chord]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const targetIdx = dockSelectedChordSlot;
              const inp = chordInputEls[targetIdx];
              if (!inp) return;
              store.pushHistory();
              inp.value = btn.dataset.ipadChord;
              commitChordRhythmModalChords(activeBar, hasSavedCustomRhythm ? currentRhythm : null, readChordInputs(), false, chordSubdiv);
              const stepAdv = chordSubdiv === 16 ? 1 : (targetIdx % 2 === 0 ? 2 : 1);
              const nextIdx = (targetIdx + stepAdv) % chordSubdiv;
              syncPadSlotHighlight(nextIdx);
            });
          });

          bottomDockBody.querySelectorAll('[data-ipad-clear-slot]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const inp = chordInputEls[dockSelectedChordSlot];
              if (!inp) return;
              store.pushHistory();
              inp.value = '';
              commitChordRhythmModalChords(activeBar, hasSavedCustomRhythm ? currentRhythm : null, readChordInputs(), false, chordSubdiv);
            });
          });

          bottomDockBody.querySelectorAll('[data-ipad-mod]').forEach((btn) => {
            btn.addEventListener('click', () => {
              let targetIdx = dockSelectedChordSlot;
              if (!chordInputEls[targetIdx]?.value.trim()) {
                for (let back = 1; back < chordSubdiv; back++) {
                  const cand = (dockSelectedChordSlot - back + chordSubdiv) % chordSubdiv;
                  if (chordInputEls[cand]?.value.trim()) {
                    targetIdx = cand;
                    break;
                  }
                }
              }
              const inp = chordInputEls[targetIdx];
              if (!inp || !inp.value.trim()) {
                showToast('請先在任一拍點填入和弦級數');
                return;
              }
              const mod = btn.dataset.ipadMod;
              let nextVal = inp.value.trim();
              if (mod === '#' || mod === 'b') {
                nextVal = BandChart.ChordInput.applyAccidentalToChord(nextVal, mod === '#' ? 'sharp' : 'flat');
              } else if (mod.startsWith('/')) {
                const bassPart = nextVal.indexOf('/');
                nextVal = (bassPart > 0 ? nextVal.slice(0, bassPart) : nextVal) + mod;
              } else {
                const slashIdx = nextVal.indexOf('/');
                const head = slashIdx > 0 ? nextVal.slice(0, slashIdx) : nextVal;
                const tail = slashIdx > 0 ? nextVal.slice(slashIdx) : '';
                const rootM = head.match(/^([#b]?(?:VII|III|VI|IV|II|V|I|[A-G]|[1-7])[#b]?)/);
                if (rootM) {
                  nextVal = `${rootM[1]}${mod}${tail}`;
                } else {
                  nextVal = `${head}${mod}${tail}`;
                }
              }
              store.pushHistory();
              inp.value = nextVal;
              commitChordRhythmModalChords(activeBar, hasSavedCustomRhythm ? currentRhythm : null, readChordInputs(), false, chordSubdiv);
            });
          });

          bottomDockBody.querySelectorAll('[data-ipad-tag]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const geo = getBarGeometry(activeBar);
              store.addElement({
                type: 'section',
                text: btn.dataset.ipadTag,
                color: btn.dataset.color || '#111827',
                style: btn.dataset.style || 'outline',
                x: geo.left + 2,
                y: geo.rowTop - 26,
              });
              showToast(`已於第 ${activeBar + 1} 小節加入「${btn.dataset.ipadTag}」`);
            });
          });
        }

        let typedHistoryPushed = false;
        chordInputEls.forEach((inp) => {
          const syncDockChord = () => {
            if (!typedHistoryPushed) {
              store.pushHistory();
              typedHistoryPushed = true;
            }
            commitChordRhythmModalChords(activeBar, hasSavedCustomRhythm ? currentRhythm : null, readChordInputs(), false, chordSubdiv);
          };

          BandChart.ChordUI?.attachChordAutocomplete(inp, {
            getKey: () => store.state.song.key,
            getNotation: () => selChordNotation.value,
            onSelect: () => syncDockChord(),
            onInvalid: (bad) => showToast(`「${bad}」不是有效的和弦（支援級數如 1、1maj7 或英文如 C、Gm7）`),
            onRevert: () => syncDockChord(),
          });

          inp.addEventListener('focus', () => {
            typedHistoryPushed = false;
          });
          inp.addEventListener('input', () => {
            const raw = inp.value.trim();
            if (raw && BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(raw)) {
              return; // 防呆：不合法符號暫時阻擋寫入譜面
            }
            syncDockChord();
          });
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') inp.blur();
          });
        });

        bottomDockToolbar.querySelectorAll('.dock-cr-preset').forEach((btn) => {
          btn.addEventListener('click', () => {
            dockChordSplit32 = createDefaultSplit32();
            const nextPat = applyChordRhythmPreset(btn.dataset.preset);
            commitChordRhythmModalChords(activeBar, nextPat, readChordInputs(), true, chordSubdiv);
          });
        });
        document.getElementById('dock-cr-clear').addEventListener('click', () => {
          dockChordSplit32 = createDefaultSplit32();
          commitChordRhythmModalChords(activeBar, null, readChordInputs(), true, chordSubdiv);
          showToast('已清除自訂和弦拍點節奏');
        });
        document.getElementById('dock-cr-preview')?.addEventListener('click', () => {
          audio.ensureContext();
          audio.previewChordRhythmPattern(readChordInputs(), currentRhythm, store.state.song.key, store.state.song.tempo, selPreviewInst ? selPreviewInst.value : 'auto');
        });

        document.getElementById('dock-cr-grid-wrap').addEventListener('click', (e) => {
          const stepBtn = e.target.closest('.seq-step-btn');
          if (stepBtn) {
            const slot = Number(stepBtn.dataset.slot);
            dockChordSplit32[slot] = !dockChordSplit32[slot];
            document.getElementById('dock-cr-grid-wrap').innerHTML = buildSingleTrackGridHTML(
              '和弦彈奏點',
              '刷弦 / 切分打點',
              currentRhythm,
              dockChordSplit32
            );
            return;
          }
          const cell = e.target.closest('.seq-cell');
          if (!cell) return;
          const step = Number(cell.dataset.step);
          const nextPat = [...currentRhythm];
          nextPat[step] = !nextPat[step];
          const anyHit = nextPat.some(Boolean);
          commitChordRhythmModalChords(activeBar, anyHit ? nextPat : null, readChordInputs(), true, chordSubdiv);
        });
        return;
      }

      bottomDockTitle.textContent = '🎹 編輯視窗';
      bottomDockSubtitle.textContent = '點選譜面小節或樂器即可即時編輯';
      bottomDockToolbar.innerHTML = '';
      bottomDockBody.innerHTML = '<div class="bottom-dock-empty">點選譜面上任一<strong>小節</strong>以編輯和弦與拍點節奏，或點選<strong>樂器標籤</strong>以編輯該樂器演奏頁面。</div>';
      bottomDockRenderKey = 'empty';
    }

    function updateUI() {
      const state = store.state;

      // Sync top song meta
      if (document.activeElement !== topTitle) {
        topTitle.value = state.song.title || '';
      }
      if (BandChart.KEYS.includes(state.song.key || '')) {
        topKeySelect.value = state.song.key || '';
        if (document.activeElement !== topKeyCustom) topKeyCustom.value = '';
      } else {
        topKeySelect.value = '';
        if (document.activeElement !== topKeyCustom) topKeyCustom.value = state.song.key || '';
      }
      if (document.activeElement !== topTempo) {
        topTempo.value = state.song.tempo || '';
      }

      chkInnerGrid.checked = Boolean(state.song.showInnerGrid);
      const chordSubdiv = state.settings.chordGridSubdiv === 16 ? 16 : 8;
      BandChart._chordGridSubdiv = chordSubdiv;
      if (chordSubdivSwitch) {
        chordSubdivSwitch.querySelectorAll('.seg-btn').forEach((b) => {
          b.classList.toggle('is-active', Number(b.dataset.subdiv) === chordSubdiv);
        });
      }
      if (chkHwPencilOnly) {
        chkHwPencilOnly.checked = Boolean(handwriting.pencilOnly);
      }
      if (selPaperSize) selPaperSize.value = state.song.paperSize || 'A4';
      syncDrumKitModeUI();
      selSixteenthStyle.value = state.settings.sixteenthStyle || 'sustained';
      chkPatternNumbers.checked = Boolean(state.settings.showPatternNumbers);

      btnUndo.disabled = !store.canUndo();
      btnRedo.disabled = !store.canRedo();

      // Mode buttons
      modeButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.mode === editor.toolMode);
      });
      updateArmHighlights();

      // Context panels
      const isHW = editor.toolMode === 'pen' || editor.toolMode === 'highlighter' || editor.toolMode === 'eraser';
      const isPlacing = editor.toolMode === 'place';
      const isNoteInput = editor.toolMode === 'note-input';
      const selectedList = editor.toolMode === 'select' ? editor.getSelectedElements() : [];
      const selected = selectedList.length === 1 ? selectedList[0] : null;
      const hasSelection = selectedList.length > 0;
      const activeBar = editor.selectedBarRange ? editor.selectedBarRange.start : editor.activeBarIndex;
      if (activeBar !== null && activeBar !== undefined && !isNoteInput) {
        msState.barIdx = activeBar;
      }
      const hasBarFocus = !isHW && !isPlacing && !isNoteInput && !hasSelection && activeBar !== null && activeBar !== undefined;
      const isBarMode = !isHW && !isPlacing && !isNoteInput && !hasSelection && (editor.toolMode === 'bar-select' || hasBarFocus);
      const displayBarRange = editor.selectedBarRange || (hasBarFocus ? { start: activeBar, end: activeBar } : null);

      handwritingOptions.classList.toggle('hidden', !isHW);
      placingBanner.classList.toggle('hidden', !isPlacing);
      inspectorPanel.classList.toggle('hidden', !hasSelection);
      barSelectPanel.classList.toggle('hidden', !isBarMode);
      if (idleTip) idleTip.classList.toggle('hidden', isHW || isPlacing || isNoteInput || hasSelection || isBarMode);

      if (isBarMode) {
        const range = displayBarRange;
        if (range) {
          const count = range.end - range.start + 1;
          barRangeLabel.textContent =
            count === 1 ? `已選第 ${range.start + 1} 小節` : `已選第 ${range.start + 1}～${range.end + 1} 小節 (${count}小節)`;
          if (document.activeElement !== barRangeStartInput) barRangeStartInput.value = String(range.start + 1);
          if (document.activeElement !== barRangeEndInput) barRangeEndInput.value = String(range.end + 1);
          if (document.activeElement !== barPasteTargetInput) {
            barPasteTargetInput.value = String(Math.min(54, range.end + 2));
          }
        } else {
          barRangeLabel.textContent = '請點選或拖曳小節（可選取長段）';
        }
        btnCopyBars.disabled = !range;
        btnPasteBars.disabled = !barClipboard;
        btnArmPasteBars.disabled = !barClipboard;
        btnArmPasteBars.classList.toggle('is-active', Boolean(editor.barPasteArmed));

        const spec = BandChart.getPaperSpec(state.song.paperSize || 'A4');
        const specDefaultBars = spec.barsPerRow || 6;
        const globalBars = Math.max(1, Math.min(8, Number(state.song.gridConfig?.barsPerRow) || specDefaultBars));
        const layout = BandChart.computePageLayout(state.song);
        if (selGridScope.value === 'global') {
          const gH = 4 + (state.song.gridConfig?.globalHeightDelta || 0);
          gridWVal.textContent = `${globalBars}小節`;
          gridHVal.textContent = `${gH}格`;
        } else {
          const sampleIdx = range ? range.start : editor.startBarIndex || 0;
          const bObj = layout.bars[sampleIdx];
          gridWVal.textContent = `${bObj ? bObj.rowBarsCount || globalBars : globalBars}小節`;
          gridHVal.textContent = `${bObj ? bObj.hUnits : 4}格`;
        }
      }

      renderRightPanel(selected, hasBarFocus ? activeBar : null, displayBarRange, selectedList);
      renderBottomDock(selected, hasBarFocus ? activeBar : null);

      if (isHW) {
        const hwColors =
          editor.toolMode === 'highlighter'
            ? [
                { name: '黃色螢光', value: '#facc15' },
                { name: '粉紅螢光', value: '#f472b6' },
                { name: '藍綠螢光', value: '#22d3ee' },
                { name: '萊姆螢光', value: '#a3e635' },
              ]
            : BandChart.PEN_COLORS;
        const activeColor = editor.toolMode === 'highlighter' ? handwriting.highlighterColor : handwriting.color;
        renderColorDots(penColorsEl, hwColors, activeColor, (col) => {
          if (editor.toolMode === 'highlighter') handwriting.setHighlighterColor(col);
          else handwriting.setPenColor(col);
          updateUI();
        });
      }

      if (hasSelection) {
        const isMulti = selectedList.length > 1;
        inspTitle.textContent = isMulti ? `已選取 ${selectedList.length} 項：` : '已選取：';
        inspAlignWrap.classList.toggle('hidden', !isMulti);
        btnDistX.classList.toggle('hidden', selectedList.length < 3);

        const hasText = Boolean(selected && ['chord', 'section', 'instrument', 'volta', 'modulation', 'expression'].includes(selected.type));
        inspTextWrap.classList.toggle('hidden', !hasText);
        if (hasText && document.activeElement !== inspText) {
          inspText.value =
            selected.type === 'volta'
              ? selected.label || ''
              : selected.type === 'modulation'
              ? selected.keyText || ''
              : selected.text || '';
        }

        const hasSpan = Boolean(selected && (selected.type === 'volta' || selected.type === 'skip-bar' || selected.type === 'hairpin'));
        inspVoltaSpanWrap.classList.toggle('hidden', !hasSpan);
        if (hasSpan) {
          inspVoltaSpan.value = String(selected.spanBars || 1);
        }

        const scalableTypes = new Set(['chord', 'rest', 'accidental', 'dot', 'sixteenth', 'jianpu', 'timesig', 'tempo-feel']);
        const hasScale = selectedList.length > 0 && selectedList.some((item) => scalableTypes.has(item.type));
        inspScaleWrap.classList.toggle('hidden', !hasScale);

        const isSixteenthWithNotes = Boolean(selected && selected.type === 'sixteenth' && selected.patternId !== '0');
        inspScalesWrap.classList.toggle('hidden', !isSixteenthWithNotes);
        if (isSixteenthWithNotes) {
          const slots = BandChart.SVG.getPatternNoteSlots(selected.patternId);
          const scalesArr = Array.isArray(selected.scales) ? selected.scales : [];
          const isEditingInside = inspScalesInputs.contains(document.activeElement);
          if (lastInspectedScaleId !== selected.id || !isEditingInside || inspScalesInputs.children.length !== slots.length) {
            lastInspectedScaleId = selected.id;
            inspScalesInputs.innerHTML = '';
            slots.forEach((slotIdx, i) => {
              const inp = document.createElement('input');
              inp.type = 'text';
              inp.className = 'scale-slot-input';
              inp.placeholder = `點${slotIdx + 1}`;
              inp.title = `第 ${slotIdx + 1} 拍點簡譜（↑↓調音高、←→跳下一顆音）`;
              inp.value = scalesArr[i] || '';
              inp.addEventListener('input', (ev) => {
                const cur = editor.getSelectedElement();
                if (!cur || cur.id !== selected.id) return;
                const nextScales = Array.isArray(cur.scales) ? [...cur.scales] : [];
                nextScales[i] = ev.target.value;
                store.updateElement(cur.id, { scales: nextScales }, false);
              });
              inp.addEventListener('keydown', (ev) => {
                if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
                  ev.preventDefault();
                  const cur = editor.getSelectedElement();
                  if (!cur || cur.id !== selected.id) return;
                  const delta = ev.key === 'ArrowUp' ? 1 : -1;
                  const nextVal = BandChart.SVG.stepJianpuToken(ev.target.value, delta, ev.shiftKey);
                  ev.target.value = nextVal;
                  const nextScales = Array.isArray(cur.scales) ? [...cur.scales] : [];
                  nextScales[i] = nextVal;
                  store.updateElement(cur.id, { scales: nextScales }, false);
                  const previewInstVal = selPreviewInst ? selPreviewInst.value : 'auto';
            audio.auditionJianpu(nextVal, store.state.song.key, previewInstVal);
                  return;
                }
                if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
                  const dir = ev.key === 'ArrowRight' ? 1 : -1;
                  const atEdge =
                    dir === 1
                      ? ev.target.selectionStart === ev.target.value.length
                      : ev.target.selectionStart === 0;
                  if (!atEdge && ev.target.value.length > 1) return;
                  ev.preventDefault();
                  const nextSlotInput = inspScalesInputs.children[i + dir];
                  if (nextSlotInput) {
                    nextSlotInput.focus();
                    nextSlotInput.select();
                    return;
                  }
                  // Hop to next/previous sixteenth element on the page
                  const G = BandChart.GRID;
                  const sixteenths = store
                    .getActivePage()
                    .elements.filter((e) => e.type === 'sixteenth' && e.patternId !== '0')
                    .sort((a, b) => {
                      const rA = Math.round((a.y - G.top) / G.rowStride);
                      const rB = Math.round((b.y - G.top) / G.rowStride);
                      if (rA !== rB) return rA - rB;
                      return a.x - b.x;
                    });
                  const curIdx = sixteenths.findIndex((e) => e.id === selected.id);
                  const target = sixteenths[curIdx + dir];
                  if (target) {
                    lastInspectedScaleId = null;
                    editor.selectedIds = new Set([target.id]);
                    editor.renderElements();
                    updateUI();
                    const children = inspScalesInputs.children;
                    const targetInput = dir === 1 ? children[0] : children[children.length - 1];
                    if (targetInput) {
                      targetInput.focus();
                      targetInput.select();
                    }
                  }
                }
              });
              inspScalesInputs.appendChild(inp);
            });
          }
        } else {
          lastInspectedScaleId = null;
        }

        const isSection = Boolean(selected && selected.type === 'section');
        btnToggleTagStyle.classList.toggle('hidden', !isSection);
        btnSaveAsCustomTag.classList.toggle('hidden', !isSection);

        const activeColor = selected ? selected.color || '#111827' : '';
        renderColorDots(inspColors, BandChart.TAG_COLORS, activeColor, (col) => {
          const updates = selectedList.map((item) => ({ id: item.id, patch: { color: col } }));
          store.updateElementsBatch(updates);
        });
      }

      renderMuseScoreToolbar();

      // Page tabs
      pageTabsEl.innerHTML = '';
      state.pages.forEach((p, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `page-tab ${idx === state.activePageIndex ? 'is-active' : ''}`;
        btn.textContent = `第 ${idx + 1} 頁`;
        btn.addEventListener('click', () => {
          editor.selectedId = null;
          store.setActivePage(idx);
        });
        pageTabsEl.appendChild(btn);
      });
      btnDelPage.disabled = state.pages.length <= 1;
    }

    // Initialize Editor
    editor = new BandChart.Editor.ChartEditor(sheetMount, store, handwriting, () => updateUI());
    editor.onContextMenu = (item, x, y) => openContextMenu(item, x, y);
    editor.onBarContextMenu = (barIdx, x, y) => openBarContextMenu(barIdx, x, y);
    editor.onOpenBarHub = (barIdx) => focusBarInDock(barIdx, true);
    editor.onPasteToBar = (barIdx) => pasteClipboardToBar(barIdx);
    editor.onRequestEditInstrument = (item) => focusInstrumentInDock(item, { expand: true });
    editor.getChordNotation = () => selChordNotation.value;
    editor.onInvalidChord = (bad) => showToast(`「${bad}」不是有效和弦，已自動略過（請輸入如 1、1maj7 或 C、Gm7）`);
    editor.onAccidentalApplied = (prev, next) => showToast(`已將升降記號套用於和弦：${prev} → ${next}`);

    // MuseScore Measure Editing & Step Input State & Controls
    const msState = {
      target: 'note', // 'note' | 'rhythm' | 'chord'
      duration: 'quarter', // 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth' | 'thirtysecond'
      dotted: false,
      isRest: false,
      accidental: '',
      barIdx: 0,
      step16: 0,
    };

    const MS_DUR_STEPS = {
      whole: 16,
      half: 8,
      quarter: 4,
      eighth: 2,
      sixteenth: 1,
      thirtysecond: 1,
    };

    function getMuseScoreSpan16() {
      const base = MS_DUR_STEPS[msState.duration] || 4;
      return msState.dotted && base >= 2 ? Math.min(16, Math.round(base * 1.5)) : base;
    }

    function renderMuseScoreToolbar() {
      if (!musescoreToolbar) return;
      const isNoteInput = editor.toolMode === 'note-input';
      const hasBar = editor.selectedBarRange || (editor.activeBarIndex !== null && editor.activeBarIndex !== undefined);
      const showTb = isNoteInput || (editor.toolMode === 'bar-select') || Boolean(hasBar && !editor.selectedIds.size);
      musescoreToolbar.classList.toggle('hidden', !showTb);

      if (msCursorBadge) {
        const beatNum = Math.floor(msState.step16 / 4) + 1;
        const subNames = ['正拍', 'e', '&', 'a'];
        const subLbl = subNames[msState.step16 % 4];
        msCursorBadge.textContent = `🎼 第 ${msState.barIdx + 1} 小節 · 第 ${beatNum} 拍 (${subLbl})`;
      }
      if (msTargetSwitch) {
        msTargetSwitch.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.target === msState.target));
      }
      if (msDurationGroup) {
        msDurationGroup.querySelectorAll('.ms-dur-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.dur === msState.duration));
      }
      msBtnDot?.classList.toggle('is-active', msState.dotted);
      msBtnRest?.classList.toggle('is-active', msState.isRest);
      msBtnFlat?.classList.toggle('is-active', msState.accidental === 'b');
      msBtnNat?.classList.toggle('is-active', msState.accidental === '♮');
      msBtnSharp?.classList.toggle('is-active', msState.accidental === '#');

      if (IS_IPAD) {
        const msPad = document.getElementById('ipad-ms-pad');
        if (msPad) {
          msPad.classList.toggle('hidden', !isNoteInput);
          msPad.querySelectorAll('[data-ms-dur]').forEach((b) => b.classList.toggle('is-active', b.dataset.msDur === msState.duration));
          msPad.querySelector('[data-ms-act="dot"]')?.classList.toggle('is-active', msState.dotted);
          msPad.querySelector('[data-ms-act="rest"]')?.classList.toggle('is-active', msState.isRest);
          msPad.querySelectorAll('[data-ms-acc]').forEach((b) => b.classList.toggle('is-active', b.dataset.msAcc === msState.accidental));
          const padTitle = msPad.querySelector('#ipad-ms-pad-pos');
          if (padTitle) {
            const beatNum = Math.floor(msState.step16 / 4) + 1;
            const subLbl = ['正拍', 'e', '&', 'a'][msState.step16 % 4];
            padTitle.textContent = `第 ${msState.barIdx + 1} 小節 · 第 ${beatNum} 拍 (${subLbl})`;
          }
        }
      }

      editor.updateMuseScoreCursor(msState.barIdx, msState.step16, getMuseScoreSpan16(), isNoteInput);
    }

    function enterMuseScoreModeAtBar(barIdx = null, step16 = 0) {
      const targetBar = barIdx !== null && barIdx !== undefined
        ? barIdx
        : editor.activeBarIndex !== null && editor.activeBarIndex !== undefined
        ? editor.activeBarIndex
        : editor.startBarIndex || 0;
      msState.barIdx = Math.max(0, targetBar);
      msState.step16 = Math.max(0, Math.min(15, Number(step16) || 0));
      armedKey = null;
      editor.selectedIds.clear();
      editor.setToolMode('note-input');
      showToast(`MuseScore 小節編輯模式已開啟（第 ${msState.barIdx + 1} 小節，按 N 或 Esc 退出）`);
    }

    function advanceMuseScoreCursor(deltaSteps16) {
      const layout = BandChart.computePageLayout(store.state.song);
      const maxBars = Math.max(1, layout.bars.length);
      let totalStep = msState.barIdx * 16 + msState.step16 + deltaSteps16;
      if (totalStep < 0) totalStep = 0;
      if (totalStep >= maxBars * 16) totalStep = maxBars * 16 - 1;
      msState.barIdx = Math.floor(totalStep / 16);
      msState.step16 = totalStep % 16;
      editor.activeBarIndex = msState.barIdx;
      renderMuseScoreToolbar();
    }

    function insertMuseScoreAtCursor(pitchDeg = null) {
      const layout = BandChart.computePageLayout(store.state.song);
      const barObj = layout.bars[msState.barIdx];
      if (!barObj) return;
      const span16 = getMuseScoreSpan16();
      const beatFrac = (msState.step16 + 0.5) / 16;
      const x = Math.round((barObj.left + beatFrac * barObj.width) * 10) / 10;

      if (msState.isRest || msState.target === 'rhythm') {
        if (msState.isRest) {
          const restMap = {
            whole: 'whole',
            half: msState.dotted ? 'half-dot' : 'half',
            quarter: msState.dotted ? 'quarter-dot' : 'quarter',
            eighth: msState.dotted ? 'eighth-dot' : 'eighth',
            sixteenth: 'sixteenth',
            thirtysecond: 'thirtysecond',
          };
          const created = store.addElement({
            type: 'rest',
            restId: restMap[msState.duration] || 'quarter',
            x,
            y: Math.round((barObj.top + barObj.height * 0.56) * 10) / 10,
            color: '#111827',
            scale: 1,
          });
          editor.selectedId = created.id;
        } else {
          const patMap = {
            whole: '1',
            half: '1',
            quarter: msState.dotted ? '14' : '1',
            eighth: msState.dotted ? '14' : '13',
            sixteenth: '1234',
            thirtysecond: '1234',
          };
          const beatIdx = Math.floor(msState.step16 / 4);
          const beatCenterX = Math.round((barObj.left + (beatIdx + 0.5) * (barObj.width / 4)) * 10) / 10;
          const created = store.addElement({
            type: 'sixteenth',
            patternId: patMap[msState.duration] || '1',
            x: beatCenterX,
            y: Math.round((barObj.top + Math.max(36, barObj.height * 0.46)) * 10) / 10,
            color: '#111827',
            scale: 1,
            notationStyle: store.state.settings.sixteenthStyle || 'sustained',
          });
          editor.selectedId = created.id;
        }
        advanceMuseScoreCursor(span16);
        return;
      }

      if (msState.target === 'chord') {
        const slot8 = Math.max(0, Math.min(7, Math.floor(msState.step16 / 2)));
        editor.openTopChordSlotEditor(msState.barIdx, slot8);
        return;
      }

      if (pitchDeg) {
        const tok = `${msState.accidental || ''}${pitchDeg}`;
        const created = store.addElement({
          type: 'jianpu',
          text: tok,
          x,
          y: Math.round((barObj.top + barObj.height * 0.62) * 10) / 10,
          color: '#111827',
          scale: 1,
        });
        msState.accidental = '';
        audio.auditionJianpu(tok, store.state.song.key, selPreviewInst ? selPreviewInst.value : 'auto');
        editor.selectedId = created.id;
        advanceMuseScoreCursor(span16);
      }
    }

    editor.onNoteInputClick = (barIdx, step16) => {
      msState.barIdx = barIdx;
      msState.step16 = step16;
      if (msState.target === 'chord') {
        editor.openTopChordSlotEditor(barIdx, Math.max(0, Math.min(7, Math.floor(step16 / 2))));
        return;
      }
      if (msState.target === 'rhythm' || msState.isRest) {
        insertMuseScoreAtCursor(null);
        return;
      }
      renderMuseScoreToolbar();
    };

    if (selPaperSize) {
      selPaperSize.addEventListener('change', () => {
        store.setPaperSizeWithReflow(selPaperSize.value);
        showToast(`紙張大小已設定為 ${BandChart.getPaperSpec(selPaperSize.value).label}`);
      });
    }

    if (msTargetSwitch) {
      msTargetSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          msState.target = btn.dataset.target || 'note';
          renderMuseScoreToolbar();
        });
      });
    }
    if (msDurationGroup) {
      msDurationGroup.querySelectorAll('.ms-dur-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          msState.duration = btn.dataset.dur || 'quarter';
          renderMuseScoreToolbar();
        });
      });
    }
    msBtnDot?.addEventListener('click', () => {
      msState.dotted = !msState.dotted;
      renderMuseScoreToolbar();
    });
    msBtnRest?.addEventListener('click', () => {
      msState.isRest = !msState.isRest;
      renderMuseScoreToolbar();
    });
    [
      [msBtnFlat, 'b'],
      [msBtnNat, '♮'],
      [msBtnSharp, '#'],
    ].forEach(([btn, acc]) => {
      btn?.addEventListener('click', () => {
        msState.accidental = msState.accidental === acc ? '' : acc;
        renderMuseScoreToolbar();
      });
    });
    msBtnQ?.addEventListener('click', () => {
      const order = ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirtysecond'];
      const next = order[Math.min(order.length - 1, order.indexOf(msState.duration) + 1)] || 'sixteenth';
      msState.duration = next;
      renderMuseScoreToolbar();
    });
    msBtnW?.addEventListener('click', () => {
      const order = ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirtysecond'];
      const next = order[Math.max(0, order.indexOf(msState.duration) - 1)] || 'quarter';
      msState.duration = next;
      renderMuseScoreToolbar();
    });
    msBtnStepPrev?.addEventListener('click', () => advanceMuseScoreCursor(-getMuseScoreSpan16()));
    msBtnStepNext?.addEventListener('click', () => advanceMuseScoreCursor(getMuseScoreSpan16()));
    msBtnRowBreak?.addEventListener('click', () => toggleRowBreakAtBar(msState.barIdx));
    btnBarRowBreak?.addEventListener('click', () => {
      const targetBar = editor.selectedBarRange ? editor.selectedBarRange.end : editor.activeBarIndex ?? editor.startBarIndex ?? 0;
      toggleRowBreakAtBar(targetBar);
    });
    msBtnInsertBar?.addEventListener('click', () => {
      const target = editor.selectedBarRange ? editor.selectedBarRange.start : msState.barIdx;
      store.shiftBarsFromIndex(target, 1);
      showToast(`已於第 ${target + 1} 小節插入 1 個空白小節`);
    });
    msBtnDeleteBar?.addEventListener('click', () => {
      const range = editor.selectedBarRange || { start: msState.barIdx, end: msState.barIdx };
      const count = Math.max(1, range.end - range.start + 1);
      store.shiftBarsFromIndex(range.start, -count);
      showToast(`已刪除第 ${range.start + 1} 小節起 ${count} 小節並遞補後續內容`);
    });
    msBtnClearBar?.addEventListener('click', () => {
      const range = editor.selectedBarRange || { start: msState.barIdx, end: msState.barIdx };
      const layout = BandChart.computePageLayout(store.state.song);
      const page = store.getActivePage();
      store.pushHistory();
      page.elements = page.elements.filter((el) => {
        if (el.y < BandChart.GRID.top - 34) return true;
        const idx = BandChart.findNearestBarIndexForCoords(layout, el.x, el.y);
        return idx < range.start || idx > range.end;
      });
      store.notify('elements');
      showToast(`已清空第 ${range.start + 1}${range.end > range.start ? `～${range.end + 1}` : ''} 小節內容`);
    });
    msBtnExit?.addEventListener('click', () => {
      armedKey = null;
      editor.setToolMode('select');
    });
    if (IS_IPAD) {
      const msPad = document.getElementById('ipad-ms-pad');
      if (msPad) {
        msPad.addEventListener('click', (e) => {
          const pitchBtn = e.target.closest('[data-ms-pitch]');
          if (pitchBtn) {
            msState.target = 'note';
            msState.isRest = false;
            insertMuseScoreAtCursor(pitchBtn.dataset.msPitch);
            return;
          }
          const durBtn = e.target.closest('[data-ms-dur]');
          if (durBtn) {
            msState.duration = durBtn.dataset.msDur || 'quarter';
            renderMuseScoreToolbar();
            return;
          }
          const accBtn = e.target.closest('[data-ms-acc]');
          if (accBtn) {
            const acc = accBtn.dataset.msAcc;
            msState.accidental = msState.accidental === acc ? '' : acc;
            renderMuseScoreToolbar();
            return;
          }
          const actBtn = e.target.closest('[data-ms-act]');
          if (!actBtn) return;
          const act = actBtn.dataset.msAct;
          if (act === 'dot') {
            msState.dotted = !msState.dotted;
            renderMuseScoreToolbar();
          } else if (act === 'rest') {
            msState.isRest = true;
            insertMuseScoreAtCursor(null);
            msState.isRest = false;
            renderMuseScoreToolbar();
          } else if (act === 'rhythm') {
            const prevTarget = msState.target;
            msState.target = 'rhythm';
            insertMuseScoreAtCursor(null);
            msState.target = prevTarget;
          } else if (act === 'prev') {
            advanceMuseScoreCursor(-getMuseScoreSpan16());
          } else if (act === 'next') {
            advanceMuseScoreCursor(getMuseScoreSpan16());
          } else if (act === 'row-break') {
            toggleRowBreakAtBar(msState.barIdx);
          } else if (act === 'done') {
            armedKey = null;
            editor.setToolMode('select');
          }
        });
      }

      document.getElementById('btn-close-ipad-drawer')?.addEventListener('click', () => {
        sidebarEl?.classList.remove('is-drawer-open');
        document.body.classList.remove('ipad-drawer-open');
      });
      document.getElementById('ipad-drawer-backdrop')?.addEventListener('click', () => {
        sidebarEl?.classList.remove('is-drawer-open');
        document.body.classList.remove('ipad-drawer-open');
      });
      document.getElementById('btn-zoom-fit')?.addEventListener('click', () => {
        const spec = BandChart.getPaperSpec(store.state.song.paperSize || 'A4');
        const availW = Math.max(300, stageEl.clientWidth - 28);
        const fitZoom = Math.max(0.45, Math.min(1.5, Math.floor((availW / spec.width) * 20) / 20));
        editor.setZoom(fitZoom);
        if (zoomLabel) zoomLabel.textContent = `${Math.round(editor.zoom * 100)}%`;
        requestAnimationFrame(() => {
          stageEl.scrollLeft = Math.max(0, (stageEl.scrollWidth - stageEl.clientWidth) / 2);
        });
      });
    }

    editor.onStartBarChange = (idx) => {
      if (btnPlayStart) btnPlayStart.textContent = `起點: 第${idx + 1}小節`;
    };
    editor.onZoomChange = (z) => {
      if (zoomLabel) zoomLabel.textContent = `${Math.round(z * 100)}%`;
    };
    editor.onRequestEditScales = () => {
      updateUI();
      const firstInput = inspScalesInputs.querySelector('input');
      if (firstInput) {
        firstInput.focus();
        firstInput.select();
      }
    };
    editor.onBarTap = (barIdx) => {
      if (!IS_IPAD) return;
      dockChordBarIdx = null;
      setBottomDockCollapsed(false);
    };

    // Subscribe to store updates
    store.subscribe((_state, reason) => {
      editor.render();
      if (reason === 'settings' || reason === 'customTags' || reason === 'customInstruments' || reason === 'lineup' || reason === 'import') {
        renderPaletteSections();
      }
      updateUI();
    });

    // Initial render
    function refreshCustomTagColors() {
      renderColorDots(customTagColorsEl, BandChart.TAG_COLORS, customTagColor, (col) => {
        customTagColor = col;
        refreshCustomTagColors();
      });
    }

    function refreshCustomInstColors() {
      renderColorDots(customInstColorsEl, BandChart.TAG_COLORS, customInstColor, (col) => {
        customInstColor = col;
        refreshCustomInstColors();
      });
    }

    populateKeySelects();
    populateChordBuilderSelects();
    refreshCustomTagColors();
    refreshCustomInstColors();

    renderPaletteSections();
    updateUI();

    // Auto-fit initial zoom to viewport width if narrow (or always fit on iPad), and center horizontally
    const stageEl = document.getElementById('sheet-stage');
    const stageWidth = stageEl.clientWidth - (IS_IPAD ? 28 : 48);
    const pageSpecW = BandChart.getPaperSpec(store.state.song.paperSize || 'A4').width || BandChart.PAGE_WIDTH;
    if (IS_IPAD && stageWidth > 280) {
      const fitZoom = Math.max(0.5, Math.min(1.15, Math.floor((stageWidth / pageSpecW) * 20) / 20));
      editor.setZoom(fitZoom);
      if (zoomLabel) zoomLabel.textContent = `${Math.round(editor.zoom * 100)}%`;
    } else if (stageWidth > 320 && stageWidth < pageSpecW) {
      const fitZoom = Math.max(0.55, Math.floor((stageWidth / pageSpecW) * 20) / 20);
      editor.setZoom(fitZoom);
      if (zoomLabel) zoomLabel.textContent = `${Math.round(editor.zoom * 100)}%`;
    } else {
      editor.setZoom(1);
    }
    requestAnimationFrame(() => {
      const centeredLeft = Math.max(0, (stageEl.scrollWidth - stageEl.clientWidth) / 2);
      stageEl.scrollLeft = centeredLeft;
      stageEl.scrollTop = IS_IPAD ? 20 : 96;
    });

    // Warm up Web Audio on first user interaction to prevent playback delay (Desktop only)
    if (!IS_IPAD && BandChart.Audio) {
      const warmAudio = () => {
        audio.ensureContext();
        window.removeEventListener('touchstart', warmAudio);
        window.removeEventListener('pointerdown', warmAudio);
        window.removeEventListener('keydown', warmAudio);
      };
      window.addEventListener('touchstart', warmAudio, { passive: true });
      window.addEventListener('pointerdown', warmAudio, { passive: true });
      window.addEventListener('keydown', warmAudio, { passive: true });
    }

    // Audio Preview Wiring
    audio.onBarChange = (barObj) => editor.setPlayheadBar(barObj);
    audio.onStop = () => {
      if (!btnPlayPreview) return;
      btnPlayPreview.textContent = '▶ 播放預覽';
      btnPlayPreview.classList.remove('is-playing');
    };
    if (btnPlayPreview) {
      btnPlayPreview.addEventListener('click', async () => {
        audio.ensureContext();
        if (audio.isPlaying) {
          audio.stop();
        } else {
          btnPlayPreview.textContent = '⏹ 停止';
          btnPlayPreview.classList.add('is-playing');
          await audio.playPage(store.getActivePage(), store.state.song, {
            instrument: selPreviewInst ? selPreviewInst.value : 'auto',
            withDrums: chkPreviewDrums ? chkPreviewDrums.checked : false,
            withMetronome: chkMetronome ? chkMetronome.checked : false,
            startBarIndex: editor.startBarIndex || 0,
          });
          if (!audio.isPlaying) {
            btnPlayPreview.textContent = '▶ 播放預覽';
            btnPlayPreview.classList.remove('is-playing');
          }
        }
      });
    }
    if (btnPlayStart) {
      btnPlayStart.addEventListener('click', () => {
        editor.setStartBarIndex(0);
        showToast('已重設播放起點為第 1 小節');
      });
    }

    // Sidebar Toggle
    if (btnToggleSidebar && sidebarEl) {
      btnToggleSidebar.addEventListener('click', () => {
        if (IS_IPAD) {
          sidebarEl.classList.toggle('is-drawer-open');
          document.body.classList.toggle('ipad-drawer-open', sidebarEl.classList.contains('is-drawer-open'));
          return;
        }
        const collapsed = sidebarEl.classList.toggle('is-collapsed');
        btnToggleSidebar.textContent = collapsed ? '▶ 展開工具列' : '◀ 收合工具列';
      });
    }

    // Drum Modal Events
    drumGridWrap.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('.seq-step-btn');
      if (stepBtn) {
        const slot = Number(stepBtn.dataset.slot);
        draftDrumSplit32[slot] = !draftDrumSplit32[slot];
        renderDrumSequencer();
        return;
      }
      const cell = e.target.closest('.seq-cell');
      if (!cell) return;
      const pieceId = cell.dataset.piece;
      const step = Number(cell.dataset.step);
      if (!draftDrumPattern[pieceId]) draftDrumPattern[pieceId] = new Array(32).fill(false);
      draftDrumPattern[pieceId][step] = !draftDrumPattern[pieceId][step];
      cell.classList.toggle('is-on-drum', draftDrumPattern[pieceId][step]);
      if (pieceId === 'crossstick' || pieceId === 'snare') {
        refreshDrumCueInputAuto();
      }
      if (draftDrumPattern[pieceId][step]) {
        const ctx = audio.ensureContext();
        if (ctx) audio.playDrum(pieceId, ctx.currentTime + 0.005, 0.65);
      }
    });
    inputDrumCueText.addEventListener('input', () => {
      draftDrumCueEditedManually = true;
    });
    document.querySelectorAll('.drum-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftDrumPattern = applyDrumPreset(btn.dataset.preset);
        draftDrumSplit32 = createDefaultSplit32();
        draftDrumCueEditedManually = false;
        refreshDrumCueInputAuto();
        renderDrumSequencer();
      });
    });
    if (btnPreviewDrumModal) {
      btnPreviewDrumModal.addEventListener('click', () => {
        audio.ensureContext();
        audio.previewDrumPattern(draftDrumPattern, store.state.song.tempo);
      });
    }
    btnSaveDrum.addEventListener('click', () => {
      if (editingDrumTargetId) {
        const patch = { drumPattern: JSON.parse(JSON.stringify(draftDrumPattern)) };
        if (chkDrumCueText.checked && inputDrumCueText.value.trim()) {
          patch.text = inputDrumCueText.value.trim();
        } else {
          patch.text = 'Dr';
        }
        store.updateElement(editingDrumTargetId, patch);
        showToast('已儲存鼓組節奏');
      }
      closeDrumModal();
    });
    btnCancelDrum.addEventListener('click', closeDrumModal);
    btnCloseDrum.addEventListener('click', closeDrumModal);

    // Melody Modal Events (按壓和弦 / 彈旋律線)
    melodyModeSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftMelodyMode = btn.dataset.melmode || 'melody';
        renderMelodyRoll();
      });
    });
    melodyGridWrap.addEventListener('pointerdown', (e) => {
      if (draftMelodyMode !== 'chord') return;
      handleChordCompPointerDown(
        e,
        melodyGridWrap,
        () => draftChordCompPattern,
        (next) => {
          draftChordCompPattern = next;
          renderMelodyRoll();
        }
      );
    });
    melodyGridWrap.addEventListener('click', (e) => {
      const decBtn = e.target.closest('.mel-pos-dec');
      if (decBtn && draftMelodyMode === 'melody') {
        modalMelodyOctShift = Math.max(-2, modalMelodyOctShift - 1);
        renderMelodyRoll();
        return;
      }
      const incBtn = e.target.closest('.mel-pos-inc');
      if (incBtn && draftMelodyMode === 'melody') {
        modalMelodyOctShift = Math.min(2, modalMelodyOctShift + 1);
        renderMelodyRoll();
        return;
      }
      const keyBtn = e.target.closest('.piano-key[data-key-note]');
      if (keyBtn && draftMelodyMode === 'melody') {
        const noteToken = keyBtn.dataset.keyNote;
        const slotIdx = Math.floor(modalMelodyActiveStep / 2);
        const adv = draftMelodySplit32[slotIdx] ? 1 : 2;
        draftMelodyPattern[modalMelodyActiveStep] = noteToken;
        modalMelodyActiveStep = (modalMelodyActiveStep + adv) % 32;
        renderMelodyRoll();
        if (noteToken !== '-' && noteToken !== '0') {
          const target = store.getActivePage().elements.find((x) => x.id === editingMelodyTargetId);
          const inst = normInstKind(target?.text) || 'piano';
          audio.auditionJianpu(noteToken, store.state.song.key, inst);
        }
        return;
      }
      const stepBtn = e.target.closest('.seq-step-btn');
      if (stepBtn) {
        const slot = Number(stepBtn.dataset.slot);
        if (draftMelodyMode === 'chord') {
          draftChordCompSplit32[slot] = !draftChordCompSplit32[slot];
        } else {
          draftMelodySplit32[slot] = !draftMelodySplit32[slot];
          modalMelodyActiveStep = slot * 2;
        }
        renderMelodyRoll();
        return;
      }
      const cell = e.target.closest('.seq-cell');
      if (!cell || draftMelodyMode === 'chord') return;
      const step = Number(cell.dataset.step);
      const noteToken = cell.dataset.note;
      modalMelodyActiveStep = step;
      draftMelodyPattern[step] = draftMelodyPattern[step] === noteToken ? null : noteToken;
      renderMelodyRoll();
      if (draftMelodyPattern[step]) {
        const target = store.getActivePage().elements.find((x) => x.id === editingMelodyTargetId);
        const inst = normInstKind(target?.text) || 'piano';
        audio.auditionJianpu(noteToken, store.state.song.key, inst);
      }
    });
    document.querySelectorAll('.melody-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = new Array(32).fill(null);
        if (btn.dataset.preset === 'arp') {
          p[0] = '1'; p[4] = '5'; p[8] = "1'"; p[12] = '5';
          p[16] = '1'; p[20] = '5'; p[24] = "1'"; p[28] = '5';
        } else if (btn.dataset.preset === 'scale') {
          ['1', '2', '3', '4', '5', '6', '7', "1'"].forEach((n, idx) => (p[idx * 4] = n));
        }
        draftMelodyPattern = p;
        draftMelodySplit32 = createDefaultSplit32();
        renderMelodyRoll();
      });
    });
    document.querySelectorAll('.chord-comp-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftChordCompPattern = applyChordCompPreset(btn.dataset.preset);
        draftChordCompSplit32 = createDefaultSplit32();
        renderMelodyRoll();
      });
    });
    if (btnPreviewMelodyModal) {
      btnPreviewMelodyModal.addEventListener('click', () => {
        audio.ensureContext();
        const target = store.getActivePage().elements.find((x) => x.id === editingMelodyTargetId);
        const inst = normInstKind(target?.text) || 'piano';
        if (draftMelodyMode === 'chord') {
          const layout = BandChart.computePageLayout(store.state.song);
          const barIdx = target
            ? BandChart.findNearestBarIndexForCoords(layout, target.x, target.y)
            : melodyReturnBarIdx ?? 0;
          const { eighthChords } = getEighthChordsForBar(barIdx);
          const pat = draftChordCompPattern.some(Boolean) ? draftChordCompPattern : applyChordCompPreset('sustain');
          audio.previewChordRhythmPattern(eighthChords, pat, store.state.song.key, store.state.song.tempo, inst);
        } else {
          audio.previewMelodyPattern(draftMelodyPattern, store.state.song.key, store.state.song.tempo, inst);
        }
      });
    }
    btnSaveMelody.addEventListener('click', () => {
      if (editingMelodyTargetId) {
        if (draftMelodyMode === 'chord') {
          const hasComp = draftChordCompPattern.some(Boolean);
          store.updateElement(editingMelodyTargetId, {
            melodyMode: 'chord',
            chordCompPattern: hasComp ? [...draftChordCompPattern] : applyChordCompPreset('sustain'),
            melodyPattern: null,
          });
          showToast('已儲存樂器按壓和弦編排');
        } else {
          store.updateElement(editingMelodyTargetId, {
            melodyMode: 'melody',
            melodyPattern: [...draftMelodyPattern],
            chordCompPattern: null,
          });
          showToast('已儲存樂器旋律線');
        }
      }
      closeMelodyModal();
    });
    btnCancelMelody.addEventListener('click', closeMelodyModal);
    btnCloseMelody.addEventListener('click', closeMelodyModal);

    // Bar Hub Modal Events
    if (btnBarHubPreview) {
      btnBarHubPreview.addEventListener('click', async () => {
        if (activeBarHubIdx === null) return;
        audio.ensureContext();
        await audio.playPage(store.getActivePage(), store.state.song, {
          instrument: selPreviewInst ? selPreviewInst.value : 'auto',
          withDrums: chkPreviewDrums ? chkPreviewDrums.checked : false,
          withMetronome: chkMetronome ? chkMetronome.checked : false,
          startBarIndex: activeBarHubIdx,
        });
      });
    }
    if (btnBarHubStart) {
      btnBarHubStart.addEventListener('click', () => {
        if (activeBarHubIdx === null) return;
        editor.setStartBarIndex(activeBarHubIdx);
        showToast(`已設定播放起點：第 ${activeBarHubIdx + 1} 小節`);
      });
    }
    btnBarHubBandIn.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      placeInstrumentCueInBar(activeBarHubIdx, 'Band In', '#047857', 'band-in');
      showToast(`已加入 Band In（第 ${activeBarHubIdx + 1} 小節）`);
    });
    btnBarHubBandOut.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      placeInstrumentCueInBar(activeBarHubIdx, 'Band Out', '#dc2626', 'band-out');
      showToast(`已加入 Band Out（第 ${activeBarHubIdx + 1} 小節）`);
    });
    btnBarHubChordRhythm.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      const barIdx = activeBarHubIdx;
      modalBarHub.classList.add('hidden');
      openChordRhythmModal(barIdx, barIdx);
    });
    btnCloseBarHub.addEventListener('click', closeBarHubModal);
    btnDoneBarHub.addEventListener('click', closeBarHubModal);
    btnBarHubCopy.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      copyBarRangeToClipboard(activeBarHubIdx, activeBarHubIdx);
      renderBarHubModalContent();
    });
    btnBarHubPaste.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      if (pasteClipboardToBar(activeBarHubIdx)) {
        renderBarHubModalContent();
      }
    });
    btnHubWDec.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      adjustGridUnits('selected', 'w', -1, { start: activeBarHubIdx, end: activeBarHubIdx });
      renderBarHubModalContent();
    });
    btnHubWInc.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      adjustGridUnits('selected', 'w', 1, { start: activeBarHubIdx, end: activeBarHubIdx });
      renderBarHubModalContent();
    });
    btnHubHDec.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      adjustGridUnits('selected', 'h', -1, { start: activeBarHubIdx, end: activeBarHubIdx });
      renderBarHubModalContent();
    });
    btnHubHInc.addEventListener('click', () => {
      if (activeBarHubIdx === null) return;
      adjustGridUnits('selected', 'h', 1, { start: activeBarHubIdx, end: activeBarHubIdx });
      renderBarHubModalContent();
    });

    // Bar Range Copy/Paste & Grid Size Strip Events
    btnGridSizeShortcut.addEventListener('click', () => {
      armedKey = null;
      if (!editor.selectedBarRange) {
        const cur = editor.startBarIndex || 0;
        editor.setSelectedBarRange(cur, cur);
      }
      editor.setToolMode('bar-select');
    });
    const syncBarRangeFromInputs = () => {
      const s = Math.max(1, Math.min(54, Number(barRangeStartInput.value) || 1)) - 1;
      const e = Math.max(1, Math.min(54, Number(barRangeEndInput.value) || 1)) - 1;
      editor.setSelectedBarRange(s, e);
    };
    barRangeStartInput.addEventListener('change', syncBarRangeFromInputs);
    barRangeEndInput.addEventListener('change', syncBarRangeFromInputs);
    btnCopyBars.addEventListener('click', () => {
      const range =
        editor.selectedBarRange ||
        (editor.activeBarIndex !== null && editor.activeBarIndex !== undefined
          ? { start: editor.activeBarIndex, end: editor.activeBarIndex }
          : null);
      if (!range) return;
      copyBarRangeToClipboard(range.start, range.end);
    });
    btnPasteBars.addEventListener('click', () => {
      const targetBar = Math.max(1, Math.min(54, Number(barPasteTargetInput.value) || 1)) - 1;
      pasteClipboardToBar(targetBar);
    });
    btnArmPasteBars.addEventListener('click', () => {
      if (!barClipboard) return;
      editor.barPasteArmed = !editor.barPasteArmed;
      if (editor.barPasteArmed) showToast('請在譜面上點擊要貼上的目標小節');
      updateUI();
    });
    selGridScope.addEventListener('change', () => updateUI());
    btnGridWDec.addEventListener('click', () => adjustGridUnits(selGridScope.value, 'w', -1));
    btnGridWInc.addEventListener('click', () => adjustGridUnits(selGridScope.value, 'w', 1));
    btnGridHDec.addEventListener('click', () => adjustGridUnits(selGridScope.value, 'h', -1));
    btnGridHInc.addEventListener('click', () => adjustGridUnits(selGridScope.value, 'h', 1));
    btnGridReset.addEventListener('click', () => {
      const spec = BandChart.getPaperSpec(store.state.song.paperSize || 'A4');
      store.updateGridConfigWithReflow(() => ({
        barsPerRow: null,
        rowBarsMap: {},
        globalWidthDelta: 0,
        globalHeightDelta: 0,
        barWidthDeltas: {},
        barHeightDeltas: {},
      }));
      showToast(`已恢復預設排版（每列 ${spec.barsPerRow || 6} 小節，高度 4 格）`);
    });
    btnClearBarSel.addEventListener('click', () => {
      editor.barPasteArmed = false;
      editor.activeBarIndex = null;
      editor.setSelectedBarRange(null);
      if (editor.toolMode === 'bar-select') editor.setToolMode('select');
      else updateUI();
    });

    // Collapsible Right Panel & Bottom Dock Toggles + Panel Resizers
    btnToggleRightPanel?.addEventListener('click', () => setRightPanelCollapsed(true));
    btnExpandRightRail?.addEventListener('click', () => setRightPanelCollapsed(false));
    btnToggleRightTop?.addEventListener('click', () => setRightPanelCollapsed(!rightPanelCollapsed));
    btnToggleBottomDock?.addEventListener('click', () => setBottomDockCollapsed(!bottomDockCollapsed));
    btnToggleBottomTop?.addEventListener('click', () => setBottomDockCollapsed(!bottomDockCollapsed));
    setRightPanelCollapsed(IS_IPAD);
    setBottomDockCollapsed(IS_IPAD);

    if (selDrumKit) {
      selDrumKit.addEventListener('change', () => setDrumSoundMode(selDrumKit.value));
    }
    if (modalDrumKitSwitch) {
      modalDrumKitSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => setDrumSoundMode(btn.dataset.kit));
      });
    }

    (function initPanelResizers() {
      if (IS_IPAD) return;
      const STORAGE_PANEL_SIZES_KEY = 'bandChartMaker.panelSizes.v1';
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_PANEL_SIZES_KEY) || 'null');
        if (saved && typeof saved === 'object') {
          if (saved.leftWidth >= 180 && saved.leftWidth <= 560 && sidebarEl) {
            sidebarEl.style.width = `${saved.leftWidth}px`;
          }
          if (saved.rightWidth >= 200 && saved.rightWidth <= 560 && rightPanelEl) {
            rightPanelEl.style.width = `${saved.rightWidth}px`;
          }
          if (saved.bottomHeight >= 120 && saved.bottomHeight <= 560 && bottomDockEl) {
            bottomDockEl.style.height = `${saved.bottomHeight}px`;
          }
        }
      } catch (_e) {
        // ignore storage read errors
      }

      const savePanelSizes = () => {
        try {
          localStorage.setItem(
            STORAGE_PANEL_SIZES_KEY,
            JSON.stringify({
              leftWidth: sidebarEl ? Math.round(sidebarEl.getBoundingClientRect().width) : 288,
              rightWidth: rightPanelEl && !rightPanelCollapsed ? Math.round(rightPanelEl.getBoundingClientRect().width) : 295,
              bottomHeight: bottomDockEl && !bottomDockCollapsed ? Math.round(bottomDockEl.getBoundingClientRect().height) : 256,
            })
          );
        } catch (_e) {
          // ignore storage write errors
        }
      };

      const attachResizer = (handleEl, axis, onMeasureStart, onResizeMove) => {
        if (!handleEl) return;
        handleEl.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          const startPos = axis === 'x' ? e.clientX : e.clientY;
          const startSize = onMeasureStart();
          handleEl.classList.add('is-resizing');
          document.body.style.cursor = axis === 'x' ? 'col-resize' : 'row-resize';
          document.body.style.userSelect = 'none';

          const onMove = (ev) => {
            const delta = (axis === 'x' ? ev.clientX : ev.clientY) - startPos;
            onResizeMove(startSize, delta);
          };

          const cleanup = () => {
            handleEl.classList.remove('is-resizing');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', cleanup);
            window.removeEventListener('pointercancel', cleanup);
            savePanelSizes();
          };

          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', cleanup);
          window.addEventListener('pointercancel', cleanup);
        });
      };

      attachResizer(
        resizerLeft,
        'x',
        () => (sidebarEl ? sidebarEl.getBoundingClientRect().width : 288),
        (startW, delta) => {
          if (!sidebarEl) return;
          const maxW = Math.min(560, Math.floor(window.innerWidth * 0.45));
          const nextW = Math.max(180, Math.min(maxW, Math.round(startW + delta)));
          sidebarEl.style.width = `${nextW}px`;
        }
      );

      attachResizer(
        resizerRight,
        'x',
        () => (rightPanelEl ? rightPanelEl.getBoundingClientRect().width : 295),
        (startW, delta) => {
          if (!rightPanelEl || rightPanelCollapsed) return;
          const maxW = Math.min(560, Math.floor(window.innerWidth * 0.45));
          const nextW = Math.max(200, Math.min(maxW, Math.round(startW - delta)));
          rightPanelEl.style.width = `${nextW}px`;
        }
      );

      attachResizer(
        resizerBottom,
        'y',
        () => (bottomDockEl ? bottomDockEl.getBoundingClientRect().height : 256),
        (startH, delta) => {
          if (!bottomDockEl || bottomDockCollapsed) return;
          const maxH = Math.min(580, Math.floor(window.innerHeight * 0.65));
          const nextH = Math.max(120, Math.min(maxH, Math.round(startH - delta)));
          bottomDockEl.style.height = `${nextH}px`;
        }
      );
    })();

    // Chord Rhythm Modal Events + Smart Autocomplete
    crChordInputs.forEach((inp) => {
      BandChart.ChordUI?.attachChordAutocomplete(inp, {
        getKey: () => store.state.song.key,
        getNotation: () => selChordNotation.value,
        onInvalid: (bad) => showToast(`「${bad}」不是有效的和弦格式`),
      });
    });

    chordRhythmGridWrap.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('.seq-step-btn');
      if (stepBtn) {
        const slot = Number(stepBtn.dataset.slot);
        draftChordSplit32[slot] = !draftChordSplit32[slot];
        renderChordRhythmRoll();
        return;
      }
      const cell = e.target.closest('.seq-cell');
      if (!cell) return;
      const step = Number(cell.dataset.step);
      draftChordRhythm[step] = !draftChordRhythm[step];
      cell.classList.toggle('is-on', draftChordRhythm[step]);
    });
    document.querySelectorAll('.cr-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftChordRhythm = applyChordRhythmPreset(btn.dataset.preset);
        draftChordSplit32 = createDefaultSplit32();
        renderChordRhythmRoll();
      });
    });
    if (btnPreviewChordRhythm) {
      btnPreviewChordRhythm.addEventListener('click', () => {
        audio.ensureContext();
        const eighthChords = crChordInputs.map((inp) => (inp ? inp.value.trim() : ''));
        const anyHit = draftChordRhythm.some(Boolean);
        const pat = anyHit ? draftChordRhythm : applyChordRhythmPreset('quarters');
        audio.previewChordRhythmPattern(eighthChords, pat, store.state.song.key, store.state.song.tempo, selPreviewInst ? selPreviewInst.value : 'auto');
      });
    }
    btnSaveChordRhythm.addEventListener('click', () => {
      if (editingChordRhythmBarIdx !== null) {
        const anyHit = draftChordRhythm.some(Boolean);
        commitChordRhythmModalChords(editingChordRhythmBarIdx, anyHit ? draftChordRhythm : null);
        showToast('已儲存和弦與拍點節奏');
      }
      closeChordRhythmModal();
    });
    btnCancelChordRhythm.addEventListener('click', closeChordRhythmModal);
    btnCloseChordRhythm.addEventListener('click', closeChordRhythmModal);

    // Clicking backdrop closes modals reliably
    [
      [modalDrum, closeDrumModal],
      [modalMelody, closeMelodyModal],
      [modalChordRhythm, closeChordRhythmModal],
      [modalBarHub, closeBarHubModal],
    ].forEach(([backdropEl, closer]) => {
      backdropEl.addEventListener('click', (e) => {
        if (e.target === backdropEl) closer();
      });
    });

    // Instrument Cue Mode Selector (In / Only / Out)
    instCueModeEl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeInstCueMode = btn.dataset.cue || 'in';
        instCueModeEl.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderPaletteSections();
      });
    });

    // Project Settings Modal (Lineup + Default Whole Rest)
    function openProjectSettingsModal() {
      const allAvailable = [
        ...BandChart.DEFAULT_INSTRUMENTS,
        ...store.state.customInstruments.map((c) => ({ ...c, title: c.label })),
      ];
      const activeIds = new Set((store.state.song.lineup || BandChart.DEFAULT_INSTRUMENTS).map((i) => i.id));
      projectLineupGrid.innerHTML = '';
      allAvailable.forEach((inst) => {
        const lbl = document.createElement('label');
        lbl.className = 'toggle-chip';
        lbl.style.borderColor = inst.color;
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.checked = activeIds.has(inst.id);
        chk.dataset.instId = inst.id;
        const span = document.createElement('span');
        span.style.color = inst.color;
        span.textContent = inst.title ? `${inst.label} (${inst.title.split(' ')[1] || inst.title})` : inst.label;
        lbl.appendChild(chk);
        lbl.appendChild(span);
        projectLineupGrid.appendChild(lbl);
      });
      chkDefaultWholeRest.checked = store.state.song.defaultWholeRest !== false;
      if (projectPaperSize) projectPaperSize.value = store.state.song.paperSize || 'A4';
      projectDraftDrumSoundMode = getDrumSoundMode();
      if (projectDrumKitSwitch) {
        projectDrumKitSwitch.querySelectorAll('.seg-btn').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.kit === projectDraftDrumSoundMode);
        });
      }
      modalProject.classList.remove('hidden');
    }

    if (projectDrumKitSwitch) {
      projectDrumKitSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          projectDraftDrumSoundMode = btn.dataset.kit === 'acoustic' ? 'acoustic' : 'electronic';
          projectDrumKitSwitch.querySelectorAll('.seg-btn').forEach((b) => {
            b.classList.toggle('is-active', b.dataset.kit === projectDraftDrumSoundMode);
          });
        });
      });
    }

    function closeProjectModal() {
      modalProject.classList.add('hidden');
    }

    btnProjectSettings.addEventListener('click', openProjectSettingsModal);
    btnOpenProjectFromTab.addEventListener('click', openProjectSettingsModal);
    btnCancelProject.addEventListener('click', closeProjectModal);
    btnCloseProject.addEventListener('click', closeProjectModal);
    btnSaveProject.addEventListener('click', () => {
      const allAvailable = [
        ...BandChart.DEFAULT_INSTRUMENTS,
        ...store.state.customInstruments,
      ];
      const nextLineup = [];
      projectLineupGrid.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
        if (chk.checked) {
          const found = allAvailable.find((i) => i.id === chk.dataset.instId);
          if (found) nextLineup.push({ id: found.id, label: found.label, color: found.color });
        }
      });
      store.setSongLineup(nextLineup);
      store.setSongField('defaultWholeRest', chkDefaultWholeRest.checked);
      store.setSongField('drumSoundMode', projectDraftDrumSoundMode);
      if (projectPaperSize) store.setPaperSizeWithReflow(projectPaperSize.value);
      syncDrumKitModeUI();
      closeProjectModal();
      showToast('已更新專案紙張、樂器配置、鼓組音色與休止符設定');
    });

    // Export & Google Drive Backup Modal
    function refreshCloudUI() {
      const connected = cloud.isConnected();
      gdriveStatusBadge.textContent = connected ? `已連結：${cloud.userEmail || 'Google'}` : '未連結';
      gdriveStatusBadge.classList.toggle('is-connected', connected);
      btnGdriveConnect.classList.toggle('hidden', connected);
      btnGdriveDisconnect.classList.toggle('hidden', !connected);
      btnGdriveBackup.disabled = !connected;
    }

    function openExportModal() {
      inputGdriveClientId.value = cloud.getSavedClientId();
      gdriveOriginHint.textContent = window.location.origin;
      gdriveLog.textContent = '';
      refreshCloudUI();
      modalExport.classList.remove('hidden');
    }

    function closeExportModal() {
      modalExport.classList.add('hidden');
    }

    btnOpenExport.addEventListener('click', openExportModal);
    btnCloseExport.addEventListener('click', closeExportModal);
    btnDoneExport.addEventListener('click', closeExportModal);

    expBtnProject.addEventListener('click', () => {
      BandChart.Export.exportJSONFile(store);
      showToast('已匯出團譜專案檔 (.bandchart.json)');
    });
    expBtnPdf.addEventListener('click', async () => {
      await BandChart.Export.exportAllPagesPDF(store);
      showToast('已匯出 GoodNotes 用 PDF');
    });
    expBtnPrint.addEventListener('click', () => {
      closeExportModal();
      BandChart.Export.printAllPages(store);
    });
    expBtnPng.addEventListener('click', async () => {
      await BandChart.Export.exportCurrentPagePNG(store);
      showToast('已匯出本頁 PNG');
    });

    btnGdriveConnect.addEventListener('click', async () => {
      gdriveLog.textContent = '正在開啟 Google 授權視窗...';
      try {
        const email = await cloud.connect(inputGdriveClientId.value);
        refreshCloudUI();
        gdriveLog.textContent = `已成功連結 Google 帳號：${email}`;
      } catch (err) {
        gdriveLog.textContent = `連結失敗：${err.message}`;
      }
    });

    btnGdriveDisconnect.addEventListener('click', () => {
      cloud.disconnect();
      refreshCloudUI();
      gdriveLog.textContent = '已中斷 Google 帳號連結';
    });

    btnGdriveBackup.addEventListener('click', async () => {
      const tasks = [];
      if (chkCloudProject.checked) {
        const p = BandChart.Export.buildProjectBlob(store);
        tasks.push({ ...p, mime: 'application/json' });
      }
      if (chkCloudPdf.checked) {
        const pdf = await BandChart.Export.buildAllPagesPDFBlob(store);
        tasks.push({ ...pdf, mime: 'application/pdf' });
      }
      if (chkCloudPng.checked) {
        const png = await BandChart.Export.buildCurrentPagePNGBlob(store);
        tasks.push({ ...png, mime: 'image/png' });
      }
      if (tasks.length === 0) {
        gdriveLog.textContent = '請至少勾選一種要備份的檔案類型。';
        return;
      }
      btnGdriveBackup.disabled = true;
      try {
        const uploaded = [];
        for (const t of tasks) {
          gdriveLog.textContent = `正在上傳 ${t.filename}...`;
          const res = await cloud.uploadFile(t.blob, t.filename, t.mime);
          uploaded.push(res.name || t.filename);
        }
        gdriveLog.textContent = `✅ 已成功備份至 Google 雲端硬碟「BandChart Backups」：${uploaded.join('、')}`;
        showToast('雲端硬碟備份完成！');
      } catch (err) {
        gdriveLog.textContent = `❌ ${err.message}`;
      } finally {
        btnGdriveBackup.disabled = !cloud.isConnected();
      }
    });

    // Bind Topbar Events
    topTitle.addEventListener('input', (e) => store.setSongField('title', e.target.value));
    topKeySelect.addEventListener('change', (e) => {
      topKeyCustom.value = '';
      store.setSongField('key', e.target.value, true);
    });
    topKeyCustom.addEventListener('input', (e) => {
      topKeySelect.value = '';
      store.setSongField('key', e.target.value);
    });
    topTempo.addEventListener('input', (e) => store.setSongField('tempo', e.target.value));

    if (btnTapTempo) {
      btnTapTempo.addEventListener('click', () => {
        const now = performance.now();
        if (tapTimes.length > 0 && now - tapTimes[tapTimes.length - 1] > 2000) {
          tapTimes = [];
        }
        tapTimes.push(now);
        if (tapTimes.length > 8) tapTimes.shift();
        if (tapTimes.length >= 2) {
          let sum = 0;
          for (let i = 1; i < tapTimes.length; i++) sum += tapTimes[i] - tapTimes[i - 1];
          const avgMs = sum / (tapTimes.length - 1);
          const bpm = Math.round(60000 / avgMs);
          if (bpm >= 25 && bpm <= 320) {
            store.setSongField('tempo', String(bpm));
          }
        }
      });
    }

    btnUndo.addEventListener('click', () => store.undo());
    btnRedo.addEventListener('click', () => store.redo());
    chkInnerGrid.addEventListener('change', (e) => {
      store.setSongField('showInnerGrid', e.target.checked);
    });
    if (chordSubdivSwitch) {
      chordSubdivSwitch.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextSub = Number(btn.dataset.subdiv) === 16 ? 16 : 8;
          BandChart._chordGridSubdiv = nextSub;
          store.setSetting('chordGridSubdiv', nextSub);
          showToast(nextSub === 16 ? '已切換為 16 分切分拍點（可直接點選切分音輸入和弦）' : '已切換為 8 分拍點輔助線');
        });
      });
    }
    if (chkHwPencilOnly) {
      chkHwPencilOnly.checked = Boolean(handwriting.pencilOnly);
      chkHwPencilOnly.addEventListener('change', () => {
        handwriting.setPencilOnly(chkHwPencilOnly.checked);
        showToast(
          chkHwPencilOnly.checked
            ? '已鎖定觸控：僅接受 Apple Pencil 輸入（手指仍可滑動／縮放）'
            : '已解除觸控鎖定：手指與 Apple Pencil 皆可手寫'
        );
      });
    }

    btnZoomOut.addEventListener('click', () => {
      editor.setZoom(Math.round((editor.zoom - 0.1) * 10) / 10);
      zoomLabel.textContent = `${Math.round(editor.zoom * 100)}%`;
    });
    btnZoomIn.addEventListener('click', () => {
      editor.setZoom(Math.round((editor.zoom + 0.1) * 10) / 10);
      zoomLabel.textContent = `${Math.round(editor.zoom * 100)}%`;
    });

    btnExportJson.addEventListener('click', () => {
      BandChart.Export.exportJSONFile(store);
      showToast('已匯出團譜 JSON 專案檔');
    });
    btnImportJson.addEventListener('click', () => fileImportJson.click());
    fileImportJson.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        store.importJSON(text);
        showToast('成功載入團譜專案檔');
      } catch (err) {
        alert(`讀取失敗：${err.message}`);
      } finally {
        fileImportJson.value = '';
      }
    });

    btnExportPng.addEventListener('click', async () => {
      try {
        await BandChart.Export.exportCurrentPagePNG(store);
        showToast('已匯出高解析 PNG 圖片');
      } catch (err) {
        alert(`匯出 PNG 失敗：${err.message}`);
      }
    });
    btnExportGoodnotesPdf.addEventListener('click', async () => {
      try {
        await BandChart.Export.exportAllPagesPDF(store);
        showToast('已匯出多頁 PDF（可直接匯入 GoodNotes）');
      } catch (err) {
        alert(`匯出 PDF 失敗：${err.message}`);
      }
    });
    btnPrintPdf.addEventListener('click', () => {
      BandChart.Export.printAllPages(store);
    });

    // Mode Buttons
    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        armedKey = null;
        if (btn.dataset.mode === 'note-input') {
          if (IS_IPAD) setBottomDockCollapsed(true);
          enterMuseScoreModeAtBar();
        } else {
          editor.setToolMode(btn.dataset.mode);
          if (IS_IPAD && ['pen', 'highlighter', 'eraser', 'pan'].includes(btn.dataset.mode)) {
            setBottomDockCollapsed(true);
            sidebarEl?.classList.remove('is-drawer-open');
            document.body.classList.remove('ipad-drawer-open');
          }
        }
      });
    });

    btnCancelPlace.addEventListener('click', () => {
      armedKey = null;
      editor.setToolMode('select');
    });

    penWidthEl.addEventListener('change', (e) => {
      handwriting.setPenWidth(e.target.value);
    });

    btnClearStrokes.addEventListener('click', () => {
      if (store.getActivePage().strokes.length === 0) return;
      if (confirm('確定要清除本頁所有手寫筆畫嗎？（可按復原鍵還原）')) {
        store.clearPageHandwriting();
      }
    });

    function convertHandwritingStrokesToElements(onlyIds = null) {
      const page = store.getActivePage();
      const targetStrokes = Array.isArray(onlyIds) && onlyIds.length > 0
        ? page.strokes.filter((s) => onlyIds.includes(s.id) && !s.isHighlighter)
        : page.strokes.filter((s) => !s.isHighlighter);
      if (targetStrokes.length === 0) {
        if (!onlyIds) showToast('目前頁面上沒有可辨識的鉛筆手寫筆跡');
        return;
      }

      const clusters = BandChart.Handwriting.recognizeStrokesClusters(targetStrokes);
      if (!clusters || clusters.length === 0) return;

      const layout = BandChart.computePageLayout(store.state.song);
      const newEls = [];
      const consumedStrokeIds = new Set();
      const labels = [];

      clusters.forEach((c) => {
        const text = String(c.text || '').trim();
        if (!text) return;
        const barIdx = BandChart.findNearestBarIndexForCoords(layout, c.box.cx, c.box.cy);
        const barObj = layout.bars[barIdx];
        c.strokeIds.forEach((sid) => consumedStrokeIds.add(sid));
        labels.push(text);

        // Big X covering bar -> skip-bar
        if (text === 'X' && barObj && c.box.w >= barObj.width * 0.4 && c.box.h >= barObj.height * 0.4) {
          newEls.push({
            type: 'skip-bar',
            spanBars: 1,
            color: '#111827',
            x: barObj.left,
            y: barObj.top,
          });
          return;
        }

        const isNearTopLine = barObj && c.box.cy >= barObj.top - 4 && c.box.cy <= barObj.top + 24;
        const isChord = BandChart.ChordInput?.isValidChordText(text) && text !== '-';
        if (isChord && (isNearTopLine || /[A-G]|maj|m7|sus|dim|aug|\//.test(text))) {
          const norm = BandChart.ChordInput.normalizeChordText(text);
          newEls.push({
            type: 'chord',
            text: norm,
            x: Math.round(c.x * 10) / 10,
            y: barObj && isNearTopLine ? Math.round((barObj.top + 12) * 10) / 10 : Math.round(c.y * 10) / 10,
            fontSize: 17,
            color: '#111827',
            bold: true,
          });
        } else if (/^[1-7]$/.test(text) && barObj && c.box.cy > barObj.top + 24) {
          newEls.push({
            type: 'jianpu',
            text,
            x: Math.round(c.box.cx * 10) / 10,
            y: Math.round(c.box.cy * 10) / 10,
            color: '#111827',
            scale: 1,
          });
        } else {
          newEls.push({
            type: 'expression',
            text,
            x: Math.round(c.x * 10) / 10,
            y: Math.round(c.y * 10) / 10,
            color: '#111827',
          });
        }
      });

      if (newEls.length === 0) return;

      store.pushHistory();
      const activePage = store.getActivePage();
      activePage.strokes = activePage.strokes.filter((s) => !consumedStrokeIds.has(s.id));
      newEls.forEach((d) => {
        activePage.elements.push({ id: BandChart.uid('el'), ...d });
      });
      store.notify('elements');
      handwriting.render();
      showToast(`已辨識手寫為：「${labels.join('、')}」（按 ↩ 復原可還原筆跡）`);
    }

    handwriting.autoRecognize = Boolean(chkHwAutoRecognize && chkHwAutoRecognize.checked);
    handwriting.onRecognizeBurst = (ids) => convertHandwritingStrokesToElements(ids);
    if (chkHwAutoRecognize) {
      chkHwAutoRecognize.addEventListener('change', () => {
        handwriting.autoRecognize = chkHwAutoRecognize.checked;
        showToast(handwriting.autoRecognize ? '已開啟自動辨識手寫為文字' : '已關閉自動辨識（可手動按辨識按鈕）');
      });
    }
    if (btnHwRecognizeNow) {
      btnHwRecognizeNow.addEventListener('click', () => convertHandwritingStrokesToElements(null));
    }

    // Inspector Events
    BandChart.ChordUI?.attachChordAutocomplete(inspText, {
      isEnabled: () => editor.getSelectedElement()?.type === 'chord',
      getKey: () => store.state.song.key,
      getNotation: () => selChordNotation.value,
      onSelect: (chosen) => {
        const sel = editor.getSelectedElement();
        if (sel && sel.type === 'chord') store.updateElement(sel.id, { text: chosen });
      },
      onInvalid: (bad) => {
        const sel = editor.getSelectedElement();
        if (sel && sel.type === 'chord') {
          showToast(`「${bad}」不是有效的和弦格式`);
        }
      },
      onRevert: (prev) => {
        const sel = editor.getSelectedElement();
        if (sel && sel.type === 'chord') store.updateElement(sel.id, { text: prev }, false);
      },
    });

    inspText.addEventListener('input', (e) => {
      const sel = editor.getSelectedElement();
      if (!sel) return;
      const val = e.target.value;
      if (sel.type === 'chord' && val.trim() && BandChart.ChordInput && !BandChart.ChordInput.isValidChordText(val.trim())) {
        return; // 防呆：避免無效和弦字元即時寫入
      }
      if (sel.type === 'volta') store.updateElement(sel.id, { label: val }, false);
      else if (sel.type === 'modulation') store.updateElement(sel.id, { keyText: val }, false);
      else store.updateElement(sel.id, { text: val }, false);
    });

    inspVoltaSpan.addEventListener('change', (e) => {
      const sel = editor.getSelectedElement();
      if (!sel || (sel.type !== 'volta' && sel.type !== 'skip-bar' && sel.type !== 'hairpin')) return;
      store.updateElement(sel.id, { spanBars: Number(e.target.value) });
    });

    function adjustSelectedScale(delta) {
      const items = editor.getSelectedElements();
      if (items.length === 0) return;
      const updates = [];
      for (const sel of items) {
        if (sel.type === 'chord') {
          const nextFs = Math.max(11, Math.min(34, (sel.fontSize || 17) + delta * 2));
          updates.push({ id: sel.id, patch: { fontSize: nextFs } });
        } else if (['rest', 'accidental', 'dot', 'sixteenth', 'jianpu', 'timesig', 'tempo-feel'].includes(sel.type)) {
          const nextScale = Math.max(0.6, Math.min(2, Math.round(((sel.scale || 1) + delta * 0.15) * 100) / 100));
          updates.push({ id: sel.id, patch: { scale: nextScale } });
        }
      }
      if (updates.length > 0) {
        store.updateElementsBatch(updates);
      }
    }

    btnScaleDown.addEventListener('click', () => adjustSelectedScale(-1));
    btnScaleUp.addEventListener('click', () => adjustSelectedScale(1));

    btnToggleTagStyle.addEventListener('click', () => {
      const sel = editor.getSelectedElement();
      if (!sel || sel.type !== 'section') return;
      store.updateElement(sel.id, { style: sel.style === 'solid' ? 'outline' : 'solid' });
    });

    btnSaveAsCustomTag.addEventListener('click', () => {
      const sel = editor.getSelectedElement();
      if (!sel || sel.type !== 'section') return;
      const saved = store.addCustomTag({
        label: sel.text,
        color: sel.color,
        style: sel.style || 'outline',
      });
      if (saved) {
        showToast(`已另存自定義標籤「${saved.label}」`);
      }
    });

    btnDuplicateEl.addEventListener('click', () => editor.duplicateSelected());
    btnDeleteEl.addEventListener('click', () => editor.deleteSelected());
    btnClearScales.addEventListener('click', () => {
      const sel = editor.getSelectedElement();
      if (!sel || sel.type !== 'sixteenth') return;
      lastInspectedScaleId = null;
      store.updateElement(sel.id, { scales: [] });
    });
    btnAlignY.addEventListener('click', () => editor.alignSelected('y-avg'));
    btnAlignX.addEventListener('click', () => editor.alignSelected('x-avg'));
    btnDistX.addEventListener('click', () => editor.alignSelected('distribute-x'));

    // Number Chords & Jianpu Events
    selChordNotation.addEventListener('change', () => {
      updateChordBuilderPreview();
      renderPaletteSections();
    });
    [cbAcc, cbRoot, cbQual, cbBass].forEach((sel) => {
      sel.addEventListener('change', updateChordBuilderPreview);
    });
    btnPlaceCustomChord.addEventListener('click', () => {
      const label = buildCustomChordLabel();
      armPlacement(`chord:custom:${label}`, `級數和弦「${label}」`, {
        type: 'chord',
        text: label,
        fontSize: 17,
        color: '#111827',
        bold: true,
      });
    });
    [jpAcc, jpOct].forEach((sel) => {
      sel.addEventListener('change', () => {
        renderJianpuPalette();
        updateArmHighlights();
      });
    });

    // Sidebar Tabs
    sidebarTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeSidebarTab = tab.dataset.tab;
        sidebarTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        paletteSections.forEach((sec) => {
          const show = activeSidebarTab === 'all' || sec.dataset.section === activeSidebarTab;
          sec.classList.toggle('hidden', !show);
        });
      });
    });

    // Custom Tag Form
    formAddCustomTag.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = inputCustomTag.value.trim();
      if (!label) return;
      const created = store.addCustomTag({
        label,
        color: customTagColor,
        style: customTagStyleEl.value,
      });
      inputCustomTag.value = '';
      if (created) {
        showToast(`已新增並另存標籤「${created.label}」`);
        armPlacement(`ctag:${created.id}`, `標籤「${created.label}」`, {
          type: 'section',
          text: created.label,
          color: created.color,
          style: created.style,
        });
      }
    });

    // Rhythm Settings
    selSixteenthStyle.addEventListener('change', (e) => {
      store.setSetting('sixteenthStyle', e.target.value);
    });
    chkPatternNumbers.addEventListener('change', (e) => {
      store.setSetting('showPatternNumbers', e.target.checked);
    });

    // Custom Time Signature
    formCustomTimesig.addEventListener('submit', (e) => {
      e.preventDefault();
      const num = tsNum.value.trim() || '4';
      const den = tsDen.value.trim() || '4';
      armPlacement(`ts:custom`, `拍號 ${num}/${den}`, {
        type: 'timesig',
        numerator: num,
        denominator: den,
        color: '#111827',
        scale: 1,
      });
    });

    // Custom Modulation
    btnPlaceMod.addEventListener('click', () => {
      const keyText = modKeyCustom.value.trim() || modKeySelect.value || 'D';
      armPlacement(`mod:custom`, `轉調「${keyText}」`, {
        type: 'modulation',
        keyText,
        color: '#b45309',
      });
    });

    // Custom Instrument Form
    formAddInstrument.addEventListener('submit', (e) => {
      e.preventDefault();
      const label = inputCustomInstrument.value.trim();
      if (!label) return;
      const created = store.addCustomInstrument({
        label,
        color: customInstColor,
      });
      inputCustomInstrument.value = '';
      if (created) {
        showToast(`已新增樂器「${created.label}」`);
        armPlacement(`cinst:${created.id}`, `樂器「${created.label}」`, {
          type: 'instrument',
          text: created.label,
          color: created.color,
        });
      }
    });

    // Page Bar Actions
    btnAddPage.addEventListener('click', () => {
      editor.selectedId = null;
      store.addPage();
      showToast(`已新增第 ${store.state.pages.length} 頁`);
    });
    btnDupPage.addEventListener('click', () => {
      editor.selectedId = null;
      store.duplicateCurrentPage();
      showToast('已複製本頁');
    });
    btnDelPage.addEventListener('click', () => {
      if (store.state.pages.length <= 1) return;
      if (confirm(`確定要刪除第 ${store.state.activePageIndex + 1} 頁嗎？`)) {
        editor.selectedId = null;
        store.deletePage(store.state.activePageIndex);
      }
    });
    btnClearPage.addEventListener('click', () => {
      if (confirm('確定要清空本頁所有元素與手寫注記嗎？')) {
        editor.selectedId = null;
        store.clearCurrentPageAll();
      }
    });

    // Global Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const isEditingInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        closeContextMenu();
        if (!modalDrum.classList.contains('hidden')) {
          closeDrumModal();
          return;
        }
        if (!modalMelody.classList.contains('hidden')) {
          closeMelodyModal();
          return;
        }
        if (!modalChordRhythm.classList.contains('hidden')) {
          closeChordRhythmModal();
          return;
        }
        if (!modalBarHub.classList.contains('hidden')) {
          closeBarHubModal();
          return;
        }
        if (!modalProject.classList.contains('hidden')) {
          closeProjectModal();
          return;
        }
        if (!modalExport.classList.contains('hidden')) {
          closeExportModal();
          return;
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (isEditingInput) return;
        e.preventDefault();
        if (e.shiftKey) store.redo();
        else store.undo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (isEditingInput) return;
        e.preventDefault();
        store.redo();
        return;
      }

      if (isEditingInput) return;

      if (e.code === 'Space') {
        if (IS_IPAD || !btnPlayPreview) return;
        e.preventDefault();
        btnPlayPreview.click();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'c') {
        if (editor.selectedBarRange) {
          e.preventDefault();
          copyBarRangeToClipboard(editor.selectedBarRange.start, editor.selectedBarRange.end);
          return;
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'v') {
        if (barClipboard) {
          e.preventDefault();
          const dest = editor.selectedBarRange ? editor.selectedBarRange.start : editor.startBarIndex || 0;
          pasteClipboardToBar(dest);
          return;
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
        if (editor.toolMode === 'select') {
          e.preventDefault();
          const allIds = store.getActivePage().elements.map((el) => el.id);
          editor.selectedIds = new Set(allIds);
          editor.renderElements();
          updateUI();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (editor.barPasteArmed) {
          editor.barPasteArmed = false;
          updateUI();
        } else if (editor.selectedBarRange) {
          editor.setSelectedBarRange(null);
        } else if (editor.toolMode === 'place') {
          armedKey = null;
          editor.setToolMode('select');
        } else if (editor.selectedIds.size > 0) {
          editor.selectedIds.clear();
          editor.renderElements();
          updateUI();
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (editor.selectedIds.size > 0) {
          e.preventDefault();
          editor.deleteSelected();
        }
        return;
      }

      const lower = e.key.toLowerCase();
      const anyModalOpen =
        !modalDrum.classList.contains('hidden') ||
        !modalMelody.classList.contains('hidden') ||
        !modalChordRhythm.classList.contains('hidden') ||
        !modalBarHub.classList.contains('hidden') ||
        !modalProject.classList.contains('hidden') ||
        !modalExport.classList.contains('hidden');

      if (!anyModalOpen && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const singleSel = editor.getSelectedElement();
        const isPlacingSixteenth = editor.toolMode === 'place' && editor.placingTemplate?.type === 'sixteenth';
        const isPlacingRest = editor.toolMode === 'place' && editor.placingTemplate?.type === 'rest';
        const syncopationList = BandChart.SIXTEENTH_PATTERNS || [];
        const style = store.state.settings.sixteenthStyle || 'sustained';

        const applySixteenthPattern = (patId, labelHint) => {
          if (singleSel && singleSel.type === 'sixteenth') {
            store.updateElement(singleSel.id, { patternId: patId });
            showToast(`切分音切換為「${patId === '0' ? '四分休止' : patId}」${labelHint ? ` (${labelHint})` : ''}`);
          } else {
            armPlacement(`16th:${patId}`, `16分切分音「${patId}」${labelHint ? ` (${labelHint})` : ''}`, {
              type: 'sixteenth',
              patternId: patId,
              color: '#111827',
              scale: 1,
              notationStyle: style,
            });
          }
        };

        const applyRestKind = (restId, labelHint) => {
          if (singleSel && singleSel.type === 'rest') {
            store.updateElement(singleSel.id, { restId });
            showToast(`休止符切換為「${labelHint}」`);
          } else {
            armPlacement(`rest:${restId}`, labelHint, {
              type: 'rest',
              restId,
              color: '#111827',
              scale: 1,
            });
          }
        };

        // MuseScore rhythm / measure-editing / note-input shortcuts: N, 2..7, 0, ., Q/W, [/], A..G
        if (lower === 'n') {
          e.preventDefault();
          if (editor.toolMode === 'note-input') {
            armedKey = null;
            editor.setToolMode('select');
            showToast('已退出 MuseScore 記譜輸入模式');
          } else {
            enterMuseScoreModeAtBar();
          }
          return;
        }
        if (editor.toolMode === 'note-input') {
          const msNoteKeyMap = { c: '1', d: '2', e: '3', f: '4', g: '5', a: '6', b: '7' };
          if (msNoteKeyMap[lower]) {
            e.preventDefault();
            msState.target = 'note';
            msState.isRest = false;
            insertMuseScoreAtCursor(msNoteKeyMap[lower]);
            return;
          }
          if (e.key === '1') {
            e.preventDefault();
            msState.target = 'note';
            msState.isRest = false;
            insertMuseScoreAtCursor('1');
            return;
          }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            advanceMuseScoreCursor((e.key === 'ArrowRight' ? 1 : -1) * getMuseScoreSpan16());
            return;
          }
          if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            const layout = BandChart.computePageLayout(store.state.song);
            const barObj = layout.bars[msState.barIdx];
            if (barObj) {
              const cx = barObj.left + ((msState.step16 + 0.5) / 16) * barObj.width;
              const page = store.getActivePage();
              const victim = page.elements.find(
                (el) => (el.type === 'jianpu' || el.type === 'sixteenth' || el.type === 'rest') && Math.abs(el.x - cx) < barObj.width / 8 && el.y >= barObj.top && el.y <= barObj.bottom
              );
              if (victim) {
                store.deleteElement(victim.id);
              }
            }
            return;
          }
        }
        if (e.key === '2') {
          e.preventDefault();
          msState.duration = 'thirtysecond';
          if (editor.toolMode === 'note-input') {
            renderMuseScoreToolbar();
          } else {
            applyRestKind('thirtysecond', '32分休止符');
          }
          return;
        }
        if (e.key === '3') {
          e.preventDefault();
          msState.duration = 'sixteenth';
          if (editor.toolMode === 'note-input') {
            if (msState.target === 'rhythm') insertMuseScoreAtCursor(null);
            else renderMuseScoreToolbar();
          } else if (singleSel && singleSel.type === 'rest') applyRestKind('sixteenth', '16分休止符');
          else applySixteenthPattern('1234', '16分四連音');
          return;
        }
        if (e.key === '4') {
          e.preventDefault();
          msState.duration = 'eighth';
          if (editor.toolMode === 'note-input') {
            if (msState.target === 'rhythm') insertMuseScoreAtCursor(null);
            else renderMuseScoreToolbar();
          } else if (singleSel && singleSel.type === 'rest') applyRestKind('eighth', '8分休止符');
          else applySixteenthPattern('13', '8分拍點');
          return;
        }
        if (e.key === '5') {
          e.preventDefault();
          msState.duration = 'quarter';
          if (editor.toolMode === 'note-input') {
            if (msState.target === 'rhythm') insertMuseScoreAtCursor(null);
            else renderMuseScoreToolbar();
          } else if (singleSel && singleSel.type === 'rest') applyRestKind('quarter', '4分休止符');
          else applySixteenthPattern('1', '4分正拍');
          return;
        }
        if (e.key === '6') {
          e.preventDefault();
          msState.duration = 'half';
          if (editor.toolMode === 'note-input') {
            renderMuseScoreToolbar();
          } else {
            applyRestKind('half', '2分休止符');
          }
          return;
        }
        if (e.key === '7') {
          e.preventDefault();
          msState.duration = 'whole';
          if (editor.toolMode === 'note-input') {
            renderMuseScoreToolbar();
          } else {
            applyRestKind('whole', '全休止符');
          }
          return;
        }
        if (e.key === '0') {
          e.preventDefault();
          if (editor.toolMode === 'note-input') {
            msState.isRest = true;
            insertMuseScoreAtCursor(null);
            msState.isRest = false;
            renderMuseScoreToolbar();
          } else if (singleSel && singleSel.type === 'sixteenth') {
            applySixteenthPattern('0', '四分休止');
          } else if (isPlacingSixteenth) {
            applySixteenthPattern('0', '四分休止');
          } else {
            applyRestKind('quarter', '4分休止符');
          }
          return;
        }
        if (e.key === '.') {
          e.preventDefault();
          if (editor.toolMode === 'note-input') {
            msState.dotted = !msState.dotted;
            renderMuseScoreToolbar();
          } else if (singleSel && singleSel.type === 'rest') {
            const dotToggleMap = {
              half: 'half-dot',
              'half-dot': 'half',
              quarter: 'quarter-dot',
              'quarter-dot': 'quarter',
              eighth: 'eighth-dot',
              'eighth-dot': 'eighth',
            };
            const nextRest = dotToggleMap[singleSel.restId] || 'quarter-dot';
            applyRestKind(nextRest, '附點切換');
          } else if ((singleSel && singleSel.type === 'sixteenth') || isPlacingSixteenth) {
            const curPat = singleSel?.type === 'sixteenth' ? singleSel.patternId : editor.placingTemplate.patternId;
            const dottedCycle = ['14', '2', '4'];
            const nextDotted = dottedCycle[(dottedCycle.indexOf(curPat) + 1) % dottedCycle.length];
            applySixteenthPattern(nextDotted, '附點切分切換');
          } else {
            armPlacement('dot:dot', '附點記號 •', { type: 'dot', color: '#111827', scale: 1 });
          }
          return;
        }
        if (lower === 'q' || lower === 'w') {
          e.preventDefault();
          if (editor.toolMode === 'note-input') {
            const order = ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirtysecond'];
            const idx = order.indexOf(msState.duration);
            msState.duration = order[Math.max(0, Math.min(order.length - 1, idx + (lower === 'q' ? 1 : -1)))];
            renderMuseScoreToolbar();
            return;
          }
          const dir = lower === 'q' ? 1 : -1; // Q halves duration (denser subdivisions), W doubles duration (wider)
          if (singleSel && singleSel.type === 'rest') {
            const restScale = ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirtysecond'];
            const baseId = String(singleSel.restId || 'quarter').replace(/-dot$/, '');
            const idx = restScale.indexOf(baseId);
            const curIdx = idx === -1 ? 2 : idx;
            const nextId = restScale[Math.max(0, Math.min(restScale.length - 1, curIdx + dir))];
            applyRestKind(nextId, lower === 'q' ? '縮半時值' : '倍長時值');
          } else {
            const subdivChain = ['0', '1', '13', '123', '1234'];
            const curPat = singleSel?.type === 'sixteenth'
              ? singleSel.patternId
              : isPlacingSixteenth
              ? editor.placingTemplate.patternId
              : '1';
            let idx = subdivChain.indexOf(curPat);
            if (idx === -1) idx = curPat.length >= 3 ? 3 : curPat.length === 2 ? 2 : 1;
            const nextPat = subdivChain[Math.max(0, Math.min(subdivChain.length - 1, idx + dir))];
            applySixteenthPattern(nextPat, lower === 'q' ? 'Q 加細分割' : 'W 加寬分割');
          }
          return;
        }
        if (e.key === '[' || e.key === ']') {
          if (syncopationList.length > 0 && ((singleSel && singleSel.type === 'sixteenth') || isPlacingSixteenth || editor.toolMode === 'select')) {
            e.preventDefault();
            const stepDir = e.key === ']' ? 1 : -1;
            const curPat = singleSel?.type === 'sixteenth'
              ? singleSel.patternId
              : isPlacingSixteenth
              ? editor.placingTemplate.patternId
              : '1';
            const idx = Math.max(0, syncopationList.findIndex((p) => p.id === curPat));
            const nextObj = syncopationList[(idx + stepDir + syncopationList.length) % syncopationList.length];
            applySixteenthPattern(nextObj.id, nextObj.desc);
            return;
          }
        }
      }

      if (lower === 'v') {
        armedKey = null;
        editor.setToolMode('select');
      } else if (lower === 'b') {
        armedKey = null;
        editor.setToolMode('bar-select');
      } else if (lower === 't') {
        armedKey = null;
        editor.setToolMode('text');
      } else if (lower === 'p') {
        armedKey = null;
        editor.setToolMode('pen');
      } else if (lower === 'h') {
        armedKey = null;
        editor.setToolMode('highlighter');
      } else if (lower === 'e') {
        armedKey = null;
        editor.setToolMode('eraser');
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && editor.selectedIds.size > 0) {
        e.preventDefault();
        const singleSel = editor.getSelectedElement();
        if (singleSel && singleSel.type === 'jianpu' && !e.altKey) {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            const delta = e.key === 'ArrowUp' ? 1 : -1;
            const nextText = BandChart.SVG.stepJianpuToken(singleSel.text, delta, e.shiftKey);
            store.updateElement(singleSel.id, { text: nextText });
            audio.auditionJianpu(nextText, store.state.song.key, selPreviewInst ? selPreviewInst.value : 'auto');
            return;
          }
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            const dir = e.key === 'ArrowRight' ? 1 : -1;
            const adj = editor.findAdjacentJianpu(singleSel, dir);
            if (adj) {
              editor.selectedIds = new Set([adj.id]);
              editor.renderElements();
              updateUI();
            }
            return;
          }
        }
        const step = e.shiftKey ? 10 : 2;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        editor.nudgeSelected(dx, dy);
      } else if (e.key === 'Enter') {
        const singleSel = editor.getSelectedElement();
        if (singleSel && singleSel.type === 'jianpu') {
          e.preventDefault();
          editor.openInlineEditExisting(singleSel);
          return;
        }
        const barTarget =
          editor.toolMode === 'note-input'
            ? msState.barIdx
            : editor.selectedBarRange
            ? editor.selectedBarRange.end
            : editor.activeBarIndex;
        if (barTarget !== null && barTarget !== undefined && !anyModalOpen) {
          e.preventDefault();
          toggleRowBreakAtBar(barTarget);
        }
      }
    });
  });
})(window);
