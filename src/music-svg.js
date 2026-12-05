(function (global) {
  const BandChart = (global.BandChart = global.BandChart || {});

  /**
   * Standard musical rests rendered in crisp inline SVG.
   * ViewBox: 0 0 36 40
   */
  function renderRestSVG(restId, color = '#111827') {
    switch (restId) {
      case 'whole':
        // Whole rest hangs below a reference line
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="全休止符">
          <line x1="5" y1="15" x2="31" y2="15" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
          <rect x="10" y="15" width="16" height="6.5" rx="0.5" fill="${color}"/>
        </svg>`;
      case 'half':
        // Half rest sits on top of a reference line
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="二分休止符">
          <rect x="10" y="16.5" width="16" height="6.5" rx="0.5" fill="${color}"/>
          <line x1="5" y1="23" x2="31" y2="23" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
        </svg>`;
      case 'half-dot':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="附點二分休止符">
          <rect x="7" y="16.5" width="15" height="6.5" rx="0.5" fill="${color}"/>
          <line x1="3" y1="23" x2="26" y2="23" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="30" cy="19.5" r="2.4" fill="${color}"/>
        </svg>`;
      case 'quarter':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="四分休止符">
          <path d="M15.8 6.5 L22.2 13.8 C22.5 14.2 22.3 14.8 21.8 15.2 L16.8 18.8 L22.4 24.5 C22.8 25 22.4 25.8 21.6 25.6 C18.8 24.8 16.3 25.8 16 28.2 C15.7 30.3 17.5 32.3 20 33.4 C15.2 32.6 12.6 29.2 13.4 25.7 C14 23.2 16.3 22 18.7 22.6 L13.5 17.2 C13.1 16.7 13.2 16 13.8 15.6 L18.6 12 L14.4 7.3 Z" fill="${color}"/>
        </svg>`;
      case 'quarter-dot':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="附點四分休止符">
          <path d="M12.8 6.5 L19.2 13.8 C19.5 14.2 19.3 14.8 18.8 15.2 L13.8 18.8 L19.4 24.5 C19.8 25 19.4 25.8 18.6 25.6 C15.8 24.8 13.3 25.8 13 28.2 C12.7 30.3 14.5 32.3 17 33.4 C12.2 32.6 9.6 29.2 10.4 25.7 C11 23.2 13.3 22 15.7 22.6 L10.5 17.2 C10.1 16.7 10.2 16 10.8 15.6 L15.6 12 L11.4 7.3 Z" fill="${color}"/>
          <circle cx="26.5" cy="19.5" r="2.4" fill="${color}"/>
        </svg>`;
      case 'eighth':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="八分休止符">
          <circle cx="14.5" cy="14" r="2.7" fill="${color}"/>
          <path d="M14.5 15.6 C17.5 16.2 20.5 14.6 22.5 11.4 L16.2 31.5" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
      case 'eighth-dot':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="附點八分休止符">
          <circle cx="12.2" cy="14" r="2.6" fill="${color}"/>
          <path d="M12.2 15.6 C15.2 16.2 18.2 14.6 20.2 11.4 L13.9 31.5" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="26.5" cy="19" r="2.4" fill="${color}"/>
        </svg>`;
      case 'sixteenth':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="十六分休止符">
          <circle cx="14.5" cy="11.5" r="2.5" fill="${color}"/>
          <circle cx="12.7" cy="19.5" r="2.5" fill="${color}"/>
          <path d="M14.5 13 C17.8 13.5 20.6 12 22.8 9 L16 32.5" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
          <path d="M12.7 21 C16 21.5 18.8 20 20.7 17.4" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
      case 'thirtysecond':
        return `<svg viewBox="0 0 36 40" xmlns="http://www.w3.org/2000/svg" aria-label="三十二分休止符">
          <circle cx="15" cy="8.8" r="2.2" fill="${color}"/>
          <circle cx="13.2" cy="15.8" r="2.2" fill="${color}"/>
          <circle cx="11.4" cy="22.8" r="2.2" fill="${color}"/>
          <path d="M15 10.1 C18.2 10.6 20.8 9.2 23 6.5 L15.5 34" fill="none" stroke="${color}" stroke-width="1.85" stroke-linecap="round"/>
          <path d="M13.2 17.1 C16.4 17.6 19 16.2 20.9 13.8" fill="none" stroke="${color}" stroke-width="1.85" stroke-linecap="round"/>
          <path d="M11.4 24.1 C14.6 24.6 17.2 23.2 19 20.8" fill="none" stroke="${color}" stroke-width="1.85" stroke-linecap="round"/>
        </svg>`;
      default:
        return renderRestSVG('quarter', color);
    }
  }

  /**
   * Compact, bold stem-and-beam rhythm primitives (no noteheads, straight stub flags)
   * ViewBox width = 48 so rendered at ~27px fits cleanly inside a 29.75px beat column.
   */
  const SLOT_X = [8, 18.5, 29, 39.5];
  const STEM_TOP = 6;
  const STEM_BOTTOM = 22;
  const STEM_W = 2.9;
  const BEAM_H = 3.8;
  const BEAM2_OFFSET = 5.8;

  function getPatternNoteSlots(patternId) {
    if (!patternId || patternId === '0') return [];
    return patternId
      .split('')
      .map((c) => Number(c) - 1)
      .filter((n) => n >= 0 && n <= 3);
  }

  /**
   * Parses Jianpu shorthand like "1", "#4", "b7", "5'", "5+", "^5", "6.", ".6", "2''", "0", "-"
   */
  function parseJianpuToken(raw) {
    let s = String(raw || '').trim();
    if (!s) return null;

    let accidental = '';
    if (s.startsWith('#') || s.startsWith('♯')) {
      accidental = '#';
      s = s.slice(1);
    } else if (s.startsWith('b') || s.startsWith('♭')) {
      accidental = 'b';
      s = s.slice(1);
    } else if (s.startsWith('♮')) {
      accidental = '♮';
      s = s.slice(1);
    }

    let octave = 0;
    // Prefix high/low markers
    while (s.startsWith('^') || s.startsWith("'")) {
      octave += 1;
      s = s.slice(1);
    }
    while (s.startsWith('.') || s.startsWith(',') || s.startsWith('_')) {
      octave -= 1;
      s = s.slice(1);
    }
    // Suffix high/low markers
    while (s.endsWith("'") || s.endsWith('+') || s.endsWith('^')) {
      octave += 1;
      s = s.slice(0, -1);
    }
    while (s.endsWith('.') || s.endsWith('_') || s.endsWith(',')) {
      octave -= 1;
      s = s.slice(0, -1);
    }

    const digit = s.trim();
    if (!digit) return null;
    return { accidental, digit, octave: Math.max(-2, Math.min(2, octave)) };
  }

  function renderJianpuGlyphSVG(rawToken, cx, digitBaselineY, color = '#111827', fontSize = 13, lowDotOffset = 0) {
    const parsed = parseJianpuToken(rawToken);
    if (!parsed) return '';

    if (parsed.digit === '-') {
      const dashW = fontSize * 0.62;
      const y = digitBaselineY - fontSize * 0.34;
      return `<line x1="${cx - dashW / 2}" y1="${y}" x2="${cx + dashW / 2}" y2="${y}" stroke="${color}" stroke-width="${Math.max(1.5, fontSize * 0.14)}" stroke-linecap="round"/>`;
    }

    let out = '';
    if (parsed.accidental) {
      const acc = parsed.accidental === '#' ? '#' : parsed.accidental === '♮' ? '♮' : 'b';
      out += `<text x="${cx - fontSize * 0.42}" y="${digitBaselineY - fontSize * 0.4}" text-anchor="middle" font-size="${Math.round(fontSize * 0.62)}" font-weight="700" font-family="ui-sans-serif, system-ui, sans-serif" fill="${color}">${acc}</text>`;
    }

    out += `<text x="${cx}" y="${digitBaselineY}" text-anchor="middle" font-size="${fontSize}" font-weight="800" font-family="'Noto Sans TC', ui-sans-serif, system-ui, sans-serif" fill="${color}">${parsed.digit}</text>`;

    // High octave dots above digit
    if (parsed.octave > 0) {
      for (let i = 0; i < parsed.octave; i++) {
        const dy = digitBaselineY - fontSize * 0.88 - i * 3.2;
        out += `<circle cx="${cx}" cy="${dy}" r="1.35" fill="${color}"/>`;
      }
    }

    // Low octave dots below digit (and below any rhythm underlines in Zhuozhuo notation)
    if (parsed.octave < 0) {
      for (let i = 0; i < Math.abs(parsed.octave); i++) {
        const dy = digitBaselineY + 3.2 + lowDotOffset + i * 3.2;
        out += `<circle cx="${cx}" cy="${dy}" r="1.35" fill="${color}"/>`;
      }
    }

    return out;
  }

  function renderStandaloneJianpuSVG(rawToken, color = '#111827') {
    return `<svg viewBox="0 0 28 34" xmlns="http://www.w3.org/2000/svg" aria-label="簡譜 ${rawToken}">
      ${renderJianpuGlyphSVG(rawToken, 14, 22, color, 16)}
    </svg>`;
  }

  function svgStem(x, color) {
    return `<line x1="${x}" y1="${STEM_BOTTOM}" x2="${x}" y2="${STEM_TOP}" stroke="${color}" stroke-width="${STEM_W}" stroke-linecap="butt"/>`;
  }

  function svgDot(x, color) {
    return `<circle cx="${x + 5.6}" cy="${STEM_BOTTOM - 4.5}" r="2.2" fill="${color}"/>`;
  }

  function svgBeam(x1, x2, level, color) {
    const half = STEM_W / 2;
    const bx1 = x1 - half;
    const bx2 = x2 + half;
    const y = level === 1 ? STEM_TOP : STEM_TOP + BEAM2_OFFSET;
    return `<rect x="${bx1}" y="${y}" width="${bx2 - bx1}" height="${BEAM_H}" fill="${color}"/>`;
  }

  function svgBeamStub(x, dir, level, color) {
    const half = STEM_W / 2;
    const len = 6.8;
    const y = level === 1 ? STEM_TOP : STEM_TOP + BEAM2_OFFSET;
    const startX = dir === 'right' ? x - half : x - len + half;
    return `<rect x="${startX}" y="${y}" width="${len}" height="${BEAM_H}" fill="${color}"/>`;
  }

  /**
   * Straight stub flags (no curved hooks) per user request:
   * count = 1 (eighth note) or 2 (sixteenth note)
   */
  function svgStraightFlag(x, count, color, dir = 'right') {
    let out = svgBeamStub(x, dir, 1, color);
    if (count >= 2) {
      out += svgBeamStub(x, dir, 2, color);
    }
    return out;
  }

  function svgInlineRest(kind, x, color, dotted = false) {
    if (kind === 'quarter') {
      return `<path d="M${x - 1.8} 6 L${x + 2.9} 10.6 L${x - 0.9} 13.7 L${x + 3.1} 17.6 C${x + 0.8} 17, ${x - 1.3} 17.9, ${x - 1.3} 19.4 C${x - 1.3} 20.9, ${x + 0.3} 22, ${x + 2} 22.6 C${x - 1.5} 22.1, ${x - 3} 19.7, ${x - 2.4} 17.7 C${x - 2} 16.2, ${x - 0.3} 15.6, ${x + 1.1} 15.9 L${x - 2.6} 12.4 L${x + 0.8} 9.6 L${x - 2.2} 6.8 Z" fill="${color}"/>`;
    }
    if (kind === 'eighth') {
      let res = `<circle cx="${x - 2.2}" cy="11.5" r="2.1" fill="${color}"/>
        <path d="M${x - 2.2} 12.6 C${x + 0.1} 13, ${x + 2.3} 11.8, ${x + 3.6} 9.6 L${x - 0.8} 22" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
      if (dotted) {
        res += `<circle cx="${x + 5.2}" cy="13.2" r="1.7" fill="${color}"/>`;
      }
      return res;
    }
    if (kind === 'sixteenth') {
      return `<circle cx="${x - 1.6}" cy="9.5" r="1.8" fill="${color}"/>
        <circle cx="${x - 2.8}" cy="14.8" r="1.8" fill="${color}"/>
        <path d="M${x - 1.6} 10.6 C${x + 0.8} 11, ${x + 2.8} 9.9, ${x + 4.1} 8 L${x - 0.6} 22.5" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M${x - 2.8} 15.9 C${x - 0.5} 16.3, ${x + 1.4} 15.2, ${x + 2.7} 13.4" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round"/>`;
    }
    return '';
  }

  /**
   * Renders one of the 16 basic sixteenth-note patterns:
   * - '1': quarter note (single bold vertical stem, no flag)
   * - '2': 16th rest + dotted 8th note (straight stub + dot)
   * - No curved flags (straight short beam stubs)
   * - Compact width (48px viewBox) to fit inside 1 beat cell
   * - Optional Jianpu scale notes aligned under active note stems
   */
  function renderSixteenthPatternSVG(patternId, options = {}) {
    const color = options.color || '#111827';
    const style = options.notationStyle || 'sustained';
    const showNumbers = Boolean(options.showNumbers);
    const scales = Array.isArray(options.scales) ? options.scales : [];
    const hasScales = scales.some((s) => String(s || '').trim() !== '');

    const vbHeight = hasScales ? (showNumbers ? 55 : 44) : showNumbers ? 40 : 28;
    let body = '';

    const note = (slot) => svgStem(SLOT_X[slot], color);

    if (patternId === '0') {
      body = svgInlineRest('quarter', 24, color);
    } else if (style === 'grid') {
      const active = new Set(getPatternNoteSlots(patternId));
      if (patternId === '1') {
        // 正拍1: 四分音符
        body = note(0);
      } else if (patternId === '2') {
        // 切分音2: 16分休止 + 附點8分音符
        body = svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + svgStraightFlag(SLOT_X[1], 1, color, 'right') + svgDot(SLOT_X[1], color);
      } else if (patternId === '1234') {
        body = note(0) + note(1) + note(2) + note(3) + svgBeam(SLOT_X[0], SLOT_X[3], 1, color) + svgBeam(SLOT_X[0], SLOT_X[3], 2, color);
      } else if (patternId === '123') {
        body = note(0) + note(1) + note(2) + svgBeam(SLOT_X[0], SLOT_X[2], 1, color) + svgBeam(SLOT_X[0], SLOT_X[2], 2, color) + svgInlineRest('sixteenth', SLOT_X[3], color);
      } else if (patternId === '234') {
        body = svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + note(2) + note(3) + svgBeam(SLOT_X[1], SLOT_X[3], 1, color) + svgBeam(SLOT_X[1], SLOT_X[3], 2, color);
      } else if (patternId === '3') {
        body = svgInlineRest('eighth', (SLOT_X[0] + SLOT_X[1]) / 2, color) + note(2) + svgStraightFlag(SLOT_X[2], 2, color, 'right') + svgInlineRest('sixteenth', SLOT_X[3], color);
      } else if (patternId === '4') {
        body = svgInlineRest('eighth', (SLOT_X[0] + SLOT_X[1]) / 2, color) + svgInlineRest('sixteenth', SLOT_X[2], color) + note(3) + svgStraightFlag(SLOT_X[3], 2, color, 'left');
      } else {
        if (active.has(0) && active.has(1)) {
          body += note(0) + note(1) + svgBeam(SLOT_X[0], SLOT_X[1], 1, color) + svgBeam(SLOT_X[0], SLOT_X[1], 2, color);
        } else if (active.has(0)) {
          body += note(0) + svgStraightFlag(SLOT_X[0], 2, color, 'right') + svgInlineRest('sixteenth', SLOT_X[1], color);
        } else if (active.has(1)) {
          body += svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + svgStraightFlag(SLOT_X[1], 2, color, 'right');
        } else {
          body += svgInlineRest('eighth', (SLOT_X[0] + SLOT_X[1]) / 2, color);
        }

        if (active.has(2) && active.has(3)) {
          body += note(2) + note(3) + svgBeam(SLOT_X[2], SLOT_X[3], 1, color) + svgBeam(SLOT_X[2], SLOT_X[3], 2, color);
        } else if (active.has(2)) {
          body += note(2) + svgStraightFlag(SLOT_X[2], 2, color, 'right') + svgInlineRest('sixteenth', SLOT_X[3], color);
        } else if (active.has(3)) {
          body += svgInlineRest('sixteenth', SLOT_X[2], color) + note(3) + svgStraightFlag(SLOT_X[3], 2, color, 'left');
        } else {
          body += svgInlineRest('eighth', (SLOT_X[2] + SLOT_X[3]) / 2, color);
        }
      }
    } else {
      // 'sustained' (standard band rhythmic notation with straight stubs)
      switch (patternId) {
        case '1':
          // 正拍1: 四分音符 (clean single bold stem)
          body = note(0);
          break;
        case '2':
          // 切分音2: 16分休止符 + 8分附點音符
          body = svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + svgStraightFlag(SLOT_X[1], 1, color, 'right') + svgDot(SLOT_X[1], color);
          break;
        case '3':
          // 8分休止符 + 8分音符 (straight stub)
          body = svgInlineRest('eighth', (SLOT_X[0] + SLOT_X[1]) / 2, color) + note(2) + svgStraightFlag(SLOT_X[2], 1, color, 'right');
          break;
        case '4':
          // 附點8分休止符 + 16分音符 (2 straight stubs left)
          body = svgInlineRest('eighth', (SLOT_X[0] + SLOT_X[1]) / 2, color, true) + note(3) + svgStraightFlag(SLOT_X[3], 2, color, 'left');
          break;
        case '12':
          body = note(0) + note(1) + svgBeam(SLOT_X[0], SLOT_X[1], 1, color) + svgBeam(SLOT_X[0], SLOT_X[1], 2, color) + svgInlineRest('eighth', (SLOT_X[2] + SLOT_X[3]) / 2, color);
          break;
        case '13':
          body = note(0) + note(2) + svgBeam(SLOT_X[0], SLOT_X[2], 1, color);
          break;
        case '14':
          body = note(0) + svgDot(SLOT_X[0], color) + note(3) + svgBeam(SLOT_X[0], SLOT_X[3], 1, color) + svgBeamStub(SLOT_X[3], 'left', 2, color);
          break;
        case '23':
          body = svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + note(2) + svgBeam(SLOT_X[1], SLOT_X[2], 1, color) + svgBeamStub(SLOT_X[1], 'right', 2, color);
          break;
        case '24':
          body = svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + note(3) + svgBeam(SLOT_X[1], SLOT_X[3], 1, color) + svgBeamStub(SLOT_X[3], 'left', 2, color);
          break;
        case '34':
          body = svgInlineRest('eighth', (SLOT_X[0] + SLOT_X[1]) / 2, color) + note(2) + note(3) + svgBeam(SLOT_X[2], SLOT_X[3], 1, color) + svgBeam(SLOT_X[2], SLOT_X[3], 2, color);
          break;
        case '123':
          body = note(0) + note(1) + note(2) + svgBeam(SLOT_X[0], SLOT_X[2], 1, color) + svgBeam(SLOT_X[0], SLOT_X[1], 2, color);
          break;
        case '124':
          body = note(0) + note(1) + note(3) + svgBeam(SLOT_X[0], SLOT_X[3], 1, color) + svgBeamStub(SLOT_X[0], 'right', 2, color) + svgBeamStub(SLOT_X[3], 'left', 2, color);
          break;
        case '134':
          body = note(0) + note(2) + note(3) + svgBeam(SLOT_X[0], SLOT_X[3], 1, color) + svgBeam(SLOT_X[2], SLOT_X[3], 2, color);
          break;
        case '234':
          body = svgInlineRest('sixteenth', SLOT_X[0], color) + note(1) + note(2) + note(3) + svgBeam(SLOT_X[1], SLOT_X[3], 1, color) + svgBeam(SLOT_X[1], SLOT_X[3], 2, color);
          break;
        case '1234':
          body = note(0) + note(1) + note(2) + note(3) + svgBeam(SLOT_X[0], SLOT_X[3], 1, color) + svgBeam(SLOT_X[0], SLOT_X[3], 2, color);
          break;
        default:
          body = svgInlineRest('quarter', 24, color);
      }
    }

    let scalesLayer = '';
    if (hasScales) {
      const slots = getPatternNoteSlots(patternId);
      const scaleColor = options.scaleColor || '#1d4ed8';
      slots.forEach((slotIdx, i) => {
        const token = scales[i];
        if (token && String(token).trim()) {
          scalesLayer += renderJianpuGlyphSVG(token, SLOT_X[slotIdx], 37, scaleColor, 11);
        }
      });
    }

    let numberRow = '';
    if (showNumbers) {
      const numY = hasScales ? 51 : 36;
      if (patternId === '0') {
        numberRow = `<text x="24" y="${numY}" text-anchor="middle" font-size="10" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="${color}" opacity="0.78">0</text>`;
      } else {
        const slots = getPatternNoteSlots(patternId);
        numberRow = slots
          .map(
            (slotIdx) =>
              `<text x="${SLOT_X[slotIdx]}" y="${numY}" text-anchor="middle" font-size="10" font-weight="700" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="${color}" opacity="0.78">${slotIdx + 1}</text>`
          )
          .join('');
      }
    }

    return `<svg viewBox="0 0 48 ${vbHeight}" xmlns="http://www.w3.org/2000/svg" aria-label="16分切分音 ${patternId}">
      ${body}
      ${scalesLayer}
      ${numberRow}
    </svg>`;
  }

  function formatJianpuToken(accidental, digit, octave) {
    const oct = Math.max(-2, Math.min(2, octave));
    const octSuffix = oct > 0 ? "'".repeat(oct) : oct < 0 ? '.'.repeat(Math.abs(oct)) : '';
    return `${accidental || ''}${digit}${octSuffix}`;
  }

  function stepJianpuToken(rawToken, deltaSteps, octaveJump = false) {
    const parsed = parseJianpuToken(rawToken);
    if (!parsed || !/^[1-7]$/.test(parsed.digit)) {
      return deltaSteps >= 0 ? '1' : '7.';
    }
    if (octaveJump) {
      return formatJianpuToken(parsed.accidental, parsed.digit, parsed.octave + (deltaSteps > 0 ? 1 : -1));
    }
    let degIdx = Number(parsed.digit) - 1 + deltaSteps;
    let oct = parsed.octave;
    while (degIdx < 0) {
      degIdx += 7;
      oct -= 1;
    }
    while (degIdx >= 7) {
      degIdx -= 7;
      oct += 1;
    }
    return formatJianpuToken(parsed.accidental, String(degIdx + 1), oct);
  }

  function renderSkipBarSVG(spanBars = 1, color = '#111827') {
    const w = Math.max(1, Number(spanBars) || 1) * BandChart.GRID.barWidth;
    const h = BandChart.GRID.rowHeight;
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" aria-label="刪除小節">
      <line x1="6" y1="6" x2="${w - 6}" y2="${h - 6}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="${w - 6}" y1="6" x2="6" y2="${h - 6}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  /**
   * Renders repeat barlines / navigation signs.
   */
  function renderRepeatSignSVG(signId, color = '#111827') {
    switch (signId) {
      case 'repeat-start':
        return `<svg viewBox="0 0 28 78" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="0" width="4.5" height="78" fill="${color}"/>
          <line x1="12" y1="0" x2="12" y2="78" stroke="${color}" stroke-width="1.8"/>
          <circle cx="19" cy="29" r="2.8" fill="${color}"/>
          <circle cx="19" cy="49" r="2.8" fill="${color}"/>
        </svg>`;
      case 'repeat-end':
        return `<svg viewBox="0 0 28 78" xmlns="http://www.w3.org/2000/svg">
          <circle cx="9" cy="29" r="2.8" fill="${color}"/>
          <circle cx="9" cy="49" r="2.8" fill="${color}"/>
          <line x1="16" y1="0" x2="16" y2="78" stroke="${color}" stroke-width="1.8"/>
          <rect x="19.5" y="0" width="4.5" height="78" fill="${color}"/>
        </svg>`;
      case 'repeat-both':
        return `<svg viewBox="0 0 36 78" xmlns="http://www.w3.org/2000/svg">
          <circle cx="6.5" cy="29" r="2.5" fill="${color}"/>
          <circle cx="6.5" cy="49" r="2.5" fill="${color}"/>
          <line x1="12.5" y1="0" x2="12.5" y2="78" stroke="${color}" stroke-width="1.5"/>
          <rect x="15.8" y="0" width="4.4" height="78" fill="${color}"/>
          <line x1="23.5" y1="0" x2="23.5" y2="78" stroke="${color}" stroke-width="1.5"/>
          <circle cx="29.5" cy="29" r="2.5" fill="${color}"/>
          <circle cx="29.5" cy="49" r="2.5" fill="${color}"/>
        </svg>`;
      case 'double-bar':
        return `<svg viewBox="0 0 18 78" xmlns="http://www.w3.org/2000/svg">
          <line x1="6.5" y1="0" x2="6.5" y2="78" stroke="${color}" stroke-width="1.8"/>
          <line x1="11.5" y1="0" x2="11.5" y2="78" stroke="${color}" stroke-width="1.8"/>
        </svg>`;
      case 'final-bar':
        return `<svg viewBox="0 0 20 78" xmlns="http://www.w3.org/2000/svg">
          <line x1="6" y1="0" x2="6" y2="78" stroke="${color}" stroke-width="1.8"/>
          <rect x="10.5" y="0" width="5" height="78" fill="${color}"/>
        </svg>`;
      case 'segno':
        return `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
          <path d="M23 9 C20 6, 13 7, 13 11.5 C13 15.5, 23 18.5, 23 23.5 C23 28.5, 15.5 29.5, 12.5 26" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="23.5" cy="9.5" r="2" fill="${color}"/>
          <circle cx="12.5" cy="25.5" r="2" fill="${color}"/>
          <line x1="9" y1="27" x2="27" y2="8" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
          <circle cx="10.5" cy="17.5" r="1.8" fill="${color}"/>
          <circle cx="25.5" cy="17.5" r="1.8" fill="${color}"/>
        </svg>`;
      case 'coda':
        return `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="18" cy="18" rx="8.5" ry="10.5" fill="none" stroke="${color}" stroke-width="2.4"/>
          <line x1="18" y1="4" x2="18" y2="32" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
          <line x1="6" y1="18" x2="30" y2="18" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
      default:
        return '';
    }
  }

  function renderTempoFeelSVG(feel, color = '#111827') {
    const label = feel === 'half' ? '× 1/2' : '× 2';
    return `<svg viewBox="0 0 64 24" width="64" height="24" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="9.5" cy="17.5" rx="4.6" ry="3.4" transform="rotate(-20 9.5 17.5)" fill="${color}"/>
      <rect x="12.5" y="3" width="2" height="14" fill="${color}"/>
      <text x="19" y="16.5" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="800" fill="${color}">${label}</text>
    </svg>`;
  }

  function renderHairpinSVG(dir, width = 104, color = '#111827') {
    const w = Math.max(36, Math.round(width));
    if (dir === 'decresc') {
      return `<svg viewBox="0 0 ${w} 18" width="${w}" height="18" xmlns="http://www.w3.org/2000/svg">
        <polyline points="2,3 ${w - 2},9 2,15" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 ${w} 18" width="${w}" height="18" xmlns="http://www.w3.org/2000/svg">
      <polyline points="${w - 2},3 2,9 ${w - 2},15" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /**
   * Converts a 16/32-step melody roll array into Taiwan Zhuozhuo (卓著簡譜) per-beat tokens:
   * - Quarter note: 0 underlines, '-' for half/whole dash extension, '0' for rest
   * - 8th notes: 1 underline below digits
   * - 16th notes: 2 underlines below digits (handles dotted-8th+16th, 8th+16th+16th, etc.)
   * - 32nd notes: 3 underlines below digits
   */
  function convertMelodyPatternToZhuozhuo(patternInput, beats = 4) {
    const arr = Array.isArray(patternInput) ? patternInput : [];
    const steps32 = new Array(32).fill(null);
    if (arr.length >= 32) {
      for (let i = 0; i < 32; i++) if (arr[i]) steps32[i] = String(arr[i]).trim();
    } else {
      for (let i = 0; i < Math.min(16, arr.length); i++) if (arr[i]) steps32[i * 2] = String(arr[i]).trim();
    }

    const outBeats = [];
    for (let b = 0; b < beats; b++) {
      const s = steps32.slice(b * 8, b * 8 + 8);
      const has32 = [1, 3, 5, 7].some((i) => Boolean(s[i]));
      const has16 = [2, 6].some((i) => Boolean(s[i]));
      const has8 = Boolean(s[4]);

      if (!has32 && !has16 && !has8) {
        const tok = s[0] || '0';
        outBeats.push([{ token: tok, lines: 0, dotted: false }]);
      } else if (has32) {
        const items = [];
        for (let k = 0; k < 8; k++) {
          items.push({ token: s[k] || '0', lines: 3, dotted: false });
        }
        outBeats.push(items);
      } else if (has16) {
        const t0 = s[0];
        const t1 = s[2];
        const t2 = s[4];
        const t3 = s[6];
        // Dotted-8th + 16th (note at 0, '-' or null at 2 & 4, note at 6)
        if (t0 && (!t1 || t1 === '-') && (!t2 || t2 === '-') && t3) {
          outBeats.push([
            { token: t0, lines: 1, dotted: true },
            { token: t3, lines: 2, dotted: false },
          ]);
        } else if (t0 && (!t1 || t1 === '-') && t2 && t3) {
          // 8th + two 16ths
          outBeats.push([
            { token: t0, lines: 1, dotted: false },
            { token: t2, lines: 2, dotted: false },
            { token: t3, lines: 2, dotted: false },
          ]);
        } else if (t0 && t1 && t2 && (!t3 || t3 === '-')) {
          // two 16ths + 8th
          outBeats.push([
            { token: t0, lines: 2, dotted: false },
            { token: t1, lines: 2, dotted: false },
            { token: t2, lines: 1, dotted: false },
          ]);
        } else {
          outBeats.push([
            { token: t0 || '0', lines: 2, dotted: false },
            { token: t1 || '0', lines: 2, dotted: false },
            { token: t2 || '0', lines: 2, dotted: false },
            { token: t3 || '0', lines: 2, dotted: false },
          ]);
        }
      } else {
        outBeats.push([
          { token: s[0] || '0', lines: 1, dotted: false },
          { token: s[4] || '0', lines: 1, dotted: false },
        ]);
      }
    }
    return outBeats;
  }

  function renderZhuozhuoBarMelodySVG(patternInput, options = {}) {
    const beats = Math.max(1, Math.min(6, Number(options.beats) || 4));
    const width = Math.max(84, Number(options.width) || 106);
    const height = Math.max(20, Number(options.height) || 26);
    const color = options.color || '#111827';
    const fontSize = Math.max(8.5, Math.min(13, Number(options.fontSize) || 10.5));
    const beatGroups = convertMelodyPatternToZhuozhuo(patternInput, beats);

    const beatW = (width - 4) / beats;
    const baselineY = Math.round(height * 0.56);
    let svgBody = '';

    beatGroups.forEach((items, bIdx) => {
      const bx = 2 + bIdx * beatW;
      const n = items.length;
      const slotW = beatW / n;

      // Draw continuous underline runs for lines >= 1, 2, 3 across adjacent items sharing at least level `lvl`
      for (let lvl = 1; lvl <= 3; lvl++) {
        let runStart = null;
        for (let k = 0; k <= n; k++) {
          const active = k < n && items[k].lines >= lvl && items[k].token !== '-';
          if (active && runStart === null) {
            runStart = k;
          } else if (!active && runStart !== null) {
            const x1 = bx + runStart * slotW + 1.5;
            const x2 = bx + k * slotW - 1.5;
            const y = baselineY + 1.8 + (lvl - 1) * 2.4;
            svgBody += `<line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${Math.max(x1 + 3, x2).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="1.15" stroke-linecap="butt"/>`;
            runStart = null;
          }
        }
      }

      items.forEach((it, k) => {
        const cx = bx + (k + 0.5) * slotW;
        const lowDotOff = it.lines > 0 ? it.lines * 2.4 : 0;
        const effSize = n >= 4 ? Math.max(8, fontSize * 0.86) : fontSize;
        svgBody += renderJianpuGlyphSVG(it.token, cx, baselineY, color, effSize, lowDotOff);
        if (it.dotted) {
          svgBody += `<circle cx="${(cx + effSize * 0.48).toFixed(1)}" cy="${(baselineY - 2).toFixed(1)}" r="1.2" fill="${color}"/>`;
        }
      });
    });

    return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" aria-label="卓著簡譜旋律">${svgBody}</svg>`;
  }

  function renderAccidentalSVG(accId, color = '#111827') {
    if (accId === 'sharp') {
      return `<svg viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg" aria-label="升記號 ♯">
        <line x1="9" y1="3.5" x2="9" y2="24.5" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="15" y1="2.5" x2="15" y2="23.5" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="4.5" y1="11.2" x2="19.5" y2="8.8" stroke="${color}" stroke-width="2.5" stroke-linecap="butt"/>
        <line x1="4.5" y1="18.2" x2="19.5" y2="15.8" stroke="${color}" stroke-width="2.5" stroke-linecap="butt"/>
      </svg>`;
    }
    if (accId === 'flat') {
      return `<svg viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg" aria-label="降記號 ♭">
        <line x1="8.2" y1="3" x2="8.2" y2="23.5" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
        <path d="M8.2 14.5 C12.5 11.2 17.5 12.2 17.2 16 C16.9 19.6 12.2 21.8 8.2 23.2" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 24 28" xmlns="http://www.w3.org/2000/svg" aria-label="還原記號 ♮">
      <line x1="8.5" y1="3" x2="8.5" y2="18.5" stroke="${color}" stroke-width="1.85" stroke-linecap="round"/>
      <line x1="15.5" y1="9.5" x2="15.5" y2="25" stroke="${color}" stroke-width="1.85" stroke-linecap="round"/>
      <line x1="8" y1="10.8" x2="16" y2="9.2" stroke="${color}" stroke-width="2.4" stroke-linecap="butt"/>
      <line x1="8" y1="18.5" x2="16" y2="16.9" stroke="${color}" stroke-width="2.4" stroke-linecap="butt"/>
    </svg>`;
  }

  function renderRhythmDotSVG(color = '#111827') {
    return `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-label="附點記號">
      <circle cx="8" cy="8" r="3.1" fill="${color}"/>
    </svg>`;
  }

  function hasAnyDrumHit(drumPattern) {
    if (!drumPattern || typeof drumPattern !== 'object') return false;
    return Object.values(drumPattern).some((arr) => Array.isArray(arr) && arr.some(Boolean));
  }

  function renderDrumBarNotationSVG(drumPattern, options = {}) {
    const beats = Math.max(1, Math.min(6, Number(options.beats) || 4));
    const width = Math.max(76, Number(options.width) || 110);
    const height = Math.max(24, Number(options.height) || 28);
    const color = options.color || '#111827';
    if (!hasAnyDrumHit(drumPattern)) return '';

    // 5-line standard drum staff with room above for cymbals/16th beams and below for kick stems/beams/dots
    const lineYs = [7.2, 10.1, 13.0, 15.9, 18.8];
    let svgBody = lineYs
      .map(
        (ly) =>
          `<line x1="1" y1="${ly}" x2="${width - 1}" y2="${ly}" stroke="#cbd5e1" stroke-width="0.6"/>`
      )
      .join('');

    const hasHit16 = (pieceId, st16) => {
      const arr = drumPattern[pieceId];
      if (!Array.isArray(arr)) return false;
      if (arr.length >= 32) return Boolean(arr[st16 * 2] || arr[st16 * 2 + 1]);
      return Boolean(arr[st16]);
    };

    const hasHit32Odd = (pieceId, st16) => {
      const arr = drumPattern[pieceId];
      if (!Array.isArray(arr) || arr.length < 32) return false;
      return Boolean(arr[st16 * 2 + 1]);
    };

    const hasHit32Even = (pieceId, st16) => {
      const arr = drumPattern[pieceId];
      if (!Array.isArray(arr)) return false;
      if (arr.length >= 32) return Boolean(arr[st16 * 2]);
      return Boolean(arr[st16]);
    };

    const drawX = (cx, cy, r = 1.85) =>
      `<line x1="${(cx - r).toFixed(1)}" y1="${(cy - r).toFixed(1)}" x2="${(cx + r).toFixed(1)}" y2="${(cy + r).toFixed(1)}" stroke="${color}" stroke-width="1.05" stroke-linecap="round"/>` +
      `<line x1="${(cx - r).toFixed(1)}" y1="${(cy + r).toFixed(1)}" x2="${(cx + r).toFixed(1)}" y2="${(cy - r).toFixed(1)}" stroke="${color}" stroke-width="1.05" stroke-linecap="round"/>`;

    const drawOval = (cx, cy, rx = 1.8, ry = 1.25) =>
      `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(-18 ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${color}"/>`;

    const drawBeatDot = (cx, cy) =>
      `<circle cx="${(cx + 3.0).toFixed(1)}" cy="${cy.toFixed(1)}" r="1.05" fill="${color}"/>`;

    const drawInlineBeatRest = (kind, cx, cy, dotted = false) => {
      let r = '';
      if (kind === 'quarter') {
        r = `<path d="M${(cx - 1.0).toFixed(1)} ${(cy - 3.6).toFixed(1)} L${(cx + 1.4).toFixed(1)} ${(cy - 1.2).toFixed(1)} L${(cx - 0.5).toFixed(1)} ${(cy + 0.5).toFixed(1)} L${(cx + 1.5).toFixed(1)} ${(cy + 2.4).toFixed(1)} C${(cx - 0.6).toFixed(1)} ${(cy + 2.1).toFixed(1)}, ${(cx - 1.2).toFixed(1)} ${(cy + 3.6).toFixed(1)}, ${(cx + 0.8).toFixed(1)} ${(cy + 4.3).toFixed(1)} C${(cx - 1.8).toFixed(1)} ${(cy + 3.8).toFixed(1)}, ${(cx - 1.8).toFixed(1)} ${(cy + 1.5).toFixed(1)}, ${(cx + 0.2).toFixed(1)} ${(cy + 1.4).toFixed(1)} L${(cx - 1.5).toFixed(1)} ${(cy - 0.3).toFixed(1)} L${(cx + 0.4).toFixed(1)} ${(cy - 1.8).toFixed(1)} Z" fill="${color}"/>`;
      } else if (kind === 'eighth') {
        r = `<circle cx="${(cx - 0.9).toFixed(1)}" cy="${(cy - 1.2).toFixed(1)}" r="1.0" fill="${color}"/>` +
          `<path d="M${(cx - 0.9).toFixed(1)} ${(cy - 0.7).toFixed(1)} Q${(cx + 0.5).toFixed(1)} ${(cy - 0.5).toFixed(1)}, ${(cx + 1.4).toFixed(1)} ${(cy - 1.8).toFixed(1)} L${(cx - 0.3).toFixed(1)} ${(cy + 3.2).toFixed(1)}" fill="none" stroke="${color}" stroke-width="0.95" stroke-linecap="round"/>`;
      } else if (kind === 'sixteenth') {
        r = `<circle cx="${(cx - 0.7).toFixed(1)}" cy="${(cy - 2.0).toFixed(1)}" r="0.85" fill="${color}"/>` +
          `<circle cx="${(cx - 1.3).toFixed(1)}" cy="${(cy + 0.4).toFixed(1)}" r="0.85" fill="${color}"/>` +
          `<path d="M${(cx - 0.7).toFixed(1)} ${(cy - 1.6).toFixed(1)} Q${(cx + 0.6).toFixed(1)} ${(cy - 1.4).toFixed(1)}, ${(cx + 1.3).toFixed(1)} ${(cy - 2.5).toFixed(1)} L${(cx - 0.3).toFixed(1)} ${(cy + 3.5).toFixed(1)}" fill="none" stroke="${color}" stroke-width="0.88" stroke-linecap="round"/>` +
          `<path d="M${(cx - 1.3).toFixed(1)} ${(cy + 0.8).toFixed(1)} Q${(cx - 0.1).toFixed(1)} ${(cy + 1.0).toFixed(1)}, ${(cx + 0.6).toFixed(1)} ${(cy).toFixed(1)}" fill="none" stroke="${color}" stroke-width="0.88" stroke-linecap="round"/>`;
      }
      if (dotted) {
        r += `<circle cx="${(cx + 2.7).toFixed(1)}" cy="${(cy + 0.3).toFixed(1)}" r="0.95" fill="${color}"/>`;
      }
      return r;
    };

    // Music-theory beat decomposition for 4 sixteenth slots -> exact beams, stubs, dots, rests
    const decomposeBeatRhythm = (mask) => {
      switch (mask) {
        case 0: // 0000: silent beat -> quarter rest
          return { rests: [{ slot: 1.5, kind: 'quarter', dotted: false }], notes: [], beam: null, stubs: [], beams16: [] };
        case 8: // 1000: quarter note (no flag/beam)
          return { rests: [], notes: [{ slot: 0, dotted: false }], beam: null, stubs: [], beams16: [] };
        case 10: // 1010: two 8th notes beamed
          return { rests: [], notes: [{ slot: 0 }, { slot: 2 }], beam: [0, 2], stubs: [], beams16: [] };
        case 9: // 1001: dotted 8th + 16th syncopation
          return {
            rests: [],
            notes: [{ slot: 0, dotted: true }, { slot: 3 }],
            beam: [0, 3],
            stubs: [{ slot: 3, dir: 'left', level: 2 }],
            beams16: [],
          };
        case 12: // 1100: two 16ths + 8th rest
          return {
            rests: [{ slot: 2.5, kind: 'eighth', dotted: false }],
            notes: [{ slot: 0 }, { slot: 1 }],
            beam: [0, 1],
            stubs: [],
            beams16: [[0, 1]],
          };
        case 14: // 1110: two 16ths + 8th
          return {
            rests: [],
            notes: [{ slot: 0 }, { slot: 1 }, { slot: 2 }],
            beam: [0, 2],
            stubs: [],
            beams16: [[0, 1]],
          };
        case 11: // 1011: 8th + two 16ths
          return {
            rests: [],
            notes: [{ slot: 0 }, { slot: 2 }, { slot: 3 }],
            beam: [0, 3],
            stubs: [],
            beams16: [[2, 3]],
          };
        case 13: // 1101: 16th + syncopated 8th + 16th
          return {
            rests: [],
            notes: [{ slot: 0 }, { slot: 1 }, { slot: 3 }],
            beam: [0, 3],
            stubs: [
              { slot: 0, dir: 'right', level: 2 },
              { slot: 3, dir: 'left', level: 2 },
            ],
            beams16: [],
          };
        case 15: // 1111: four 16ths
          return {
            rests: [],
            notes: [{ slot: 0 }, { slot: 1 }, { slot: 2 }, { slot: 3 }],
            beam: [0, 3],
            stubs: [],
            beams16: [[0, 3]],
          };
        case 2: // 0010: 8th rest + 8th note
          return {
            rests: [{ slot: 0.5, kind: 'eighth', dotted: false }],
            notes: [{ slot: 2 }],
            beam: null,
            stubs: [{ slot: 2, dir: 'right', level: 1 }],
            beams16: [],
          };
        case 3: // 0011: 8th rest + two 16ths
          return {
            rests: [{ slot: 0.5, kind: 'eighth', dotted: false }],
            notes: [{ slot: 2 }, { slot: 3 }],
            beam: [2, 3],
            stubs: [],
            beams16: [[2, 3]],
          };
        case 1: // 0001: dotted 8th rest + 16th note
          return {
            rests: [{ slot: 0.85, kind: 'eighth', dotted: true }],
            notes: [{ slot: 3 }],
            beam: null,
            stubs: [
              { slot: 3, dir: 'left', level: 1 },
              { slot: 3, dir: 'left', level: 2 },
            ],
            beams16: [],
          };
        case 4: // 0100: 16th rest + dotted 8th note (syncopated "e")
          return {
            rests: [{ slot: 0, kind: 'sixteenth', dotted: false }],
            notes: [{ slot: 1, dotted: true }],
            beam: null,
            stubs: [{ slot: 1, dir: 'right', level: 1 }],
            beams16: [],
          };
        case 6: // 0110: 16th rest + 16th + 8th
          return {
            rests: [{ slot: 0, kind: 'sixteenth', dotted: false }],
            notes: [{ slot: 1 }, { slot: 2 }],
            beam: [1, 2],
            stubs: [{ slot: 1, dir: 'right', level: 2 }],
            beams16: [],
          };
        case 7: // 0111: 16th rest + three 16ths
          return {
            rests: [{ slot: 0, kind: 'sixteenth', dotted: false }],
            notes: [{ slot: 1 }, { slot: 2 }, { slot: 3 }],
            beam: [1, 3],
            stubs: [],
            beams16: [[1, 3]],
          };
        case 5: // 0101: 16th rest + syncopated 8th + 16th
          return {
            rests: [{ slot: 0, kind: 'sixteenth', dotted: false }],
            notes: [{ slot: 1 }, { slot: 3 }],
            beam: [1, 3],
            stubs: [{ slot: 3, dir: 'left', level: 2 }],
            beams16: [],
          };
        default:
          return { rests: [], notes: [], beam: null, stubs: [], beams16: [] };
      }
    };

    const beatW = (width - 4) / beats;
    const upperPieces = ['crashL', 'crashR', 'china', 'splash', 'hihatOpen', 'hihatClosed', 'tom1', 'snare', 'crossstick', 'clap', 'tom2', 'floorTom'];

    for (let b = 0; b < beats; b++) {
      const bx = 2 + b * beatW;
      const slotW = beatW / 4;
      const stemXOf = (slotFloat, stemDir) => bx + (slotFloat + 0.5) * slotW + (stemDir === 'up' ? 1.45 : -1.45);
      const centerXOf = (slotFloat) => bx + (slotFloat + 0.5) * slotW;

      // 1. Upper voice mask across 4 sixteenth slots
      let upperMask = 0;
      const slotLowY = [null, null, null, null];
      const slotHeadY = [null, null, null, null];
      const sub32Offsets = [];

      for (let s = 0; s < 4; s++) {
        const st16 = b * 4 + s;
        if (st16 >= 16) break;
        const cx = centerXOf(s);
        const anyUpper = upperPieces.some((pid) => hasHit16(pid, st16));
        if (!anyUpper) continue;
        upperMask |= 1 << (3 - s);

        let lowestY = null;
        let dotY = 11.4;
        const markY = (ny) => {
          if (lowestY === null || ny > lowestY) lowestY = ny;
        };

        const hasCrash =
          hasHit32Even('crashL', st16) ||
          hasHit32Even('crashR', st16) ||
          hasHit32Even('china', st16) ||
          hasHit32Even('splash', st16);
        const hasHHOpen = hasHit32Even('hihatOpen', st16);
        const hasHHClosed = hasHit32Even('hihatClosed', st16);
        const hasTom1 = hasHit32Even('tom1', st16);
        const hasTom2 = hasHit32Even('tom2', st16);
        const hasFloor = hasHit32Even('floorTom', st16);
        const hasCross = hasHit32Even('crossstick', st16) || hasHit32Even('clap', st16);
        const hasSnare = hasHit32Even('snare', st16);

        if (hasCrash) {
          svgBody += drawX(cx, 4.4, 2.0);
          svgBody += `<line x1="${(cx - 2.6).toFixed(1)}" y1="4.4" x2="${(cx + 2.6).toFixed(1)}" y2="4.4" stroke="${color}" stroke-width="0.55" opacity="0.55"/>`;
          markY(4.4);
          dotY = 4.4;
        } else if (hasHHOpen) {
          svgBody += `<circle cx="${cx.toFixed(1)}" cy="5.7" r="2.1" fill="none" stroke="${color}" stroke-width="0.8"/>`;
          svgBody += drawX(cx, 5.7, 1.4);
          markY(5.7);
          dotY = 5.7;
        } else if (hasHHClosed) {
          svgBody += drawX(cx, 5.7, 1.75);
          markY(5.7);
          dotY = 5.7;
        }

        if (hasTom1) {
          svgBody += drawOval(cx, 8.6);
          markY(8.6);
          dotY = 8.6;
        }
        if (hasSnare) {
          svgBody += drawOval(cx, 11.5);
          markY(11.5);
          dotY = 11.5;
        } else if (hasCross) {
          svgBody += drawX(cx, 11.5, 1.7);
          markY(11.5);
          dotY = 11.5;
        }
        if (hasTom2) {
          svgBody += drawOval(cx, 13.0);
          markY(13.0);
          dotY = 13.0;
        }
        if (hasFloor) {
          svgBody += drawOval(cx, 14.5);
          markY(14.5);
          dotY = 14.5;
        }

        // Check 32nd off-beat stroke inside this 16th slot
        const hasOdd32 = upperPieces.some((pid) => hasHit32Odd(pid, st16));
        if (hasOdd32) {
          const ox = centerXOf(s + 0.5);
          const oy = hasSnare || hasHit32Odd('snare', st16) ? 11.5 : hasHit32Odd('tom1', st16) ? 8.6 : hasHit32Odd('tom2', st16) ? 13.0 : hasHit32Odd('floorTom', st16) ? 14.5 : 5.7;
          svgBody += oy <= 6 ? drawX(ox, oy, 1.55) : drawOval(ox, oy, 1.55, 1.1);
          sub32Offsets.push({ s, ox, oy });
          if (lowestY === null) markY(oy);
        }

        slotLowY[s] = lowestY !== null ? lowestY : 11.5;
        slotHeadY[s] = dotY;
      }

      // Draw Upper Voice Stems, Beams, Dots & Rests per Beat Theory
      const upperDecomp = decomposeBeatRhythm(upperMask);
      upperDecomp.rests.forEach((r) => {
        svgBody += drawInlineBeatRest(r.kind, centerXOf(r.slot), 12.6, r.dotted);
      });
      const upBeamY1 = 1.4;
      const upBeamY2 = 3.2;
      upperDecomp.notes.forEach((n) => {
        const sx = stemXOf(n.slot, 'up');
        const ny = slotLowY[n.slot] ?? 11.5;
        svgBody += `<line x1="${sx.toFixed(1)}" y1="${upBeamY1}" x2="${sx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${color}" stroke-width="0.9"/>`;
        if (n.dotted) {
          svgBody += drawBeatDot(centerXOf(n.slot), slotHeadY[n.slot] ?? 5.7);
        }
      });
      if (upperDecomp.beam) {
        const x1 = stemXOf(upperDecomp.beam[0], 'up') - 0.45;
        const x2 = stemXOf(upperDecomp.beam[1], 'up') + 0.45;
        svgBody += `<rect x="${x1.toFixed(1)}" y="${upBeamY1}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="1.4" fill="${color}"/>`;
      }
      upperDecomp.beams16.forEach(([sA, sB]) => {
        const x1 = stemXOf(sA, 'up') - 0.45;
        const x2 = stemXOf(sB, 'up') + 0.45;
        svgBody += `<rect x="${x1.toFixed(1)}" y="${upBeamY2}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="1.2" fill="${color}"/>`;
      });
      upperDecomp.stubs.forEach((st) => {
        const sx = stemXOf(st.slot, 'up');
        const stubW = Math.min(4.2, slotW * 0.65);
        const by = st.level === 2 ? upBeamY2 : upBeamY1;
        const rx = st.dir === 'right' ? sx - 0.45 : sx - stubW + 0.45;
        svgBody += `<rect x="${rx.toFixed(1)}" y="${by}" width="${stubW.toFixed(1)}" height="1.25" fill="${color}"/>`;
      });
      sub32Offsets.forEach((sub) => {
        const sx1 = stemXOf(sub.s, 'up');
        const sx2 = sub.ox + 1.3;
        svgBody += `<line x1="${sx2.toFixed(1)}" y1="${upBeamY1}" x2="${sx2.toFixed(1)}" y2="${sub.oy.toFixed(1)}" stroke="${color}" stroke-width="0.85"/>`;
        svgBody += `<rect x="${sx1.toFixed(1)}" y="4.7" width="${Math.max(1.8, sx2 - sx1).toFixed(1)}" height="1.0" fill="${color}"/>`;
      });

      // 2. Lower Voice (Kick Drum — Stems DOWN with accurate rhythm beams, dots & syncopated rests)
      let kickMask = 0;
      for (let s = 0; s < 4; s++) {
        const st16 = b * 4 + s;
        if (st16 >= 16) break;
        if (hasHit16('kick', st16)) {
          kickMask |= 1 << (3 - s);
          svgBody += drawOval(centerXOf(s), 17.5, 1.75, 1.25);
        }
      }
      if (kickMask !== 0) {
        const kickDecomp = decomposeBeatRhythm(kickMask);
        const downBeamY1 = height - 1.5;
        const downBeamY2 = height - 3.3;
        kickDecomp.rests.forEach((r) => {
          svgBody += drawInlineBeatRest(r.kind, centerXOf(r.slot), 21.8, r.dotted);
        });
        kickDecomp.notes.forEach((n) => {
          const sx = stemXOf(n.slot, 'down');
          svgBody += `<line x1="${sx.toFixed(1)}" y1="17.8" x2="${sx.toFixed(1)}" y2="${downBeamY1.toFixed(1)}" stroke="${color}" stroke-width="0.9"/>`;
          if (n.dotted) {
            svgBody += drawBeatDot(centerXOf(n.slot), 17.5);
          }
        });
        if (kickDecomp.beam) {
          const x1 = stemXOf(kickDecomp.beam[0], 'down') - 0.45;
          const x2 = stemXOf(kickDecomp.beam[1], 'down') + 0.45;
          svgBody += `<rect x="${x1.toFixed(1)}" y="${(downBeamY1 - 1.3).toFixed(1)}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="1.35" fill="${color}"/>`;
        }
        kickDecomp.beams16.forEach(([sA, sB]) => {
          const x1 = stemXOf(sA, 'down') - 0.45;
          const x2 = stemXOf(sB, 'down') + 0.45;
          svgBody += `<rect x="${x1.toFixed(1)}" y="${(downBeamY2 - 1.1).toFixed(1)}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="1.15" fill="${color}"/>`;
        });
        kickDecomp.stubs.forEach((st) => {
          const sx = stemXOf(st.slot, 'down');
          const stubW = Math.min(4.2, slotW * 0.65);
          const by = st.level === 2 ? downBeamY2 - 1.1 : downBeamY1 - 1.25;
          const rx = st.dir === 'right' ? sx - 0.45 : sx - stubW + 0.45;
          svgBody += `<rect x="${rx.toFixed(1)}" y="${by.toFixed(1)}" width="${stubW.toFixed(1)}" height="1.2" fill="${color}"/>`;
        });
      }
    }

    return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" aria-label="鼓組簡譜與鼓譜">${svgBody}</svg>`;
  }

  BandChart.SVG = {
    renderRestSVG,
    renderSixteenthPatternSVG,
    renderRepeatSignSVG,
    renderStandaloneJianpuSVG,
    renderAccidentalSVG,
    renderRhythmDotSVG,
    hasAnyDrumHit,
    renderDrumBarNotationSVG,
    convertMelodyPatternToZhuozhuo,
    renderZhuozhuoBarMelodySVG,
    renderSkipBarSVG,
    renderTempoFeelSVG,
    renderHairpinSVG,
    getPatternNoteSlots,
    parseJianpuToken,
    stepJianpuToken,
    SIXTEENTH_SLOT_X: SLOT_X,
  };
})(window);
