/* ============================================================================
 * invocation.js — Invocation drafting engine
 *   Composes an editable invocation draft from layered template fragments
 *   defined in data.js. Output is always a starting point for the chaplain to
 *   refine, never a finished product.
 * ==========================================================================*/

const Invocation = (() => {
  /* ctx: { occasion, tone, unit, honoree, values: [keys], custom } */
  function generate(ctx) {
    const tone = INVOCATION_TONES[ctx.tone] || INVOCATION_TONES.inclusive;
    const occasion = INVOCATION_OCCASIONS[ctx.occasion] || INVOCATION_OCCASIONS.change_of_command;
    const c = { unit: (ctx.unit || '').trim(), honoree: (ctx.honoree || '').trim() };

    const paras = [];

    // 1. Address + acknowledgment of the gathering
    paras.push(`${tone.address} ${tone.gathering(c)}`.trim());

    // 2. Occasion-specific petition
    paras.push(occasion.body(c).trim());

    // 3. Selected virtue/value lines, folded into one paragraph
    const valueLines = (ctx.values || [])
      .map((k) => INVOCATION_VALUES[k])
      .filter(Boolean);
    if (valueLines.length) paras.push(valueLines.join(' '));

    // 4. Author's custom line, if any
    if (ctx.custom && ctx.custom.trim()) paras.push(ctx.custom.trim());

    // 5. Closing benediction
    paras.push(tone.closing.trim());

    return paras.join('\n\n');
  }

  /* Suggest a sensible title from the inputs. */
  function suggestTitle(ctx) {
    const occ = (INVOCATION_OCCASIONS[ctx.occasion] || {}).name || 'Invocation';
    const who = (ctx.honoree || '').trim();
    const unit = (ctx.unit || '').trim();
    if (who) return `${occ} — ${who}`;
    if (unit) return `${occ} — ${unit}`;
    return occ;
  }

  /* Rough delivery time at ~130 words/min spoken pace. */
  function readingTime(text) {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const secs = Math.round((words / 130) * 60);
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return { words, label: m ? `${m}m ${s}s` : `${s}s` };
  }

  return { generate, suggestTitle, readingTime };
})();
