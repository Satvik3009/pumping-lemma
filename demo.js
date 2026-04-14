/* ── THEME ── */
const html = document.documentElement;
let theme = localStorage.getItem('pl-theme') || (window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
function applyTheme(t) { html.setAttribute('data-theme', t);
     document.getElementById('theme-img').src = t === 'dark' ? 'images/daylight.png' : 'images/night-mode.png';
      localStorage.setItem('pl-theme', t); }
function toggleTheme() { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(theme); }
applyTheme(theme);

/* ── DEMO LOGIC ── */
const LANGS = [
  { desc: "All strings of zero or more a's followed by zero or more b's: ε, a, b, ab, aab, aabb… Recognized by a 3-state DFA.", isR: true,  dP: 4, chk: s => /^a*b*$/.test(s),                                              gen: p => 'a'.repeat(Math.ceil(p/2)+1) + 'b'.repeat(Math.floor(p/2)+1) },
  { desc: 'Strings of zero or more "ab" pairs: ε, ab, abab, ababab… Recognized by a 3-state DFA.',                            isR: true,  dP: 4, chk: s => /^(ab)*$/.test(s),                                             gen: p => 'ab'.repeat(Math.ceil(p/2)+1) },
  { desc: 'All binary strings over {0,1} whose last symbol is 1: 1, 01, 11, 001, 101… Recognized by a 2-state DFA.',          isR: true,  dP: 3, chk: s => /^[01]+1$/.test(s),                                            gen: p => '0'.repeat(p-1) + '1' },
  { desc: "Exactly n a's followed by n b's (n≥1): ab, aabb, aaabbb… NOT regular — requires unbounded counting. Try to find a decomposition where pumping fails!", isR: false, dP: 4, chk: s => { const m = s.match(/^(a+)(b+)$/); return !!m && m[1].length === m[2].length; }, gen: p => 'a'.repeat(p) + 'b'.repeat(p) },
  { desc: 'Strings over {a,b} that read the same forwards and backwards: a, b, aba, aaa, aabaa… NOT regular — requires comparing symmetric positions.', isR: false, dP: 4, chk: s => /^[ab]*$/.test(s) && s === s.split('').reverse().join(''), gen: p => 'a'.repeat(p+1) + 'b' + 'a'.repeat(p+1) }
];

let li = 0, str = '', p = 4, xe = 0, ye = 2;
const $ = id => document.getElementById(id);
function gl() { return LANGS[li]; }

window.addEventListener('DOMContentLoaded', () => { updateLUI(); genStr(); });

function onLC() { li = parseInt($('lang-sel').value); p = gl().dP; $('psl').value = p; $('pval').textContent = p; updateLUI(); genStr(); }
function updateLUI() { const l = gl(); $('ldesc').textContent = l.desc; $('rbadge').innerHTML = l.isR ? '<span class="badge bok">Regular ✓</span>' : '<span class="badge bng">Not regular ✗</span>'; }
function onPC() { p = parseInt($('psl').value); $('pval').textContent = p; updSl(); render(); }
function genStr() { str = gl().gen(p); $('sinp').value = str; xe = 0; ye = Math.min(2, Math.min(p, str.length)); if (ye <= xe) ye = xe + 1; updSl(); render(); }
function onSC() { str = $('sinp').value; updSl(); render(); }
function onDC() { xe = parseInt($('xsl').value); ye = parseInt($('ysl').value); if (ye <= xe) { ye = xe + 1; $('ysl').value = ye; } $('xval').textContent = xe; $('yval').textContent = ye; render(); }

function updSl() {
  const n = str.length, xm = n === 0 ? 0 : Math.max(0, Math.min(p - 1, n - 1));
  $('xsl').min = 0; $('xsl').max = xm; xe = Math.min(Math.max(0, xe), xm); $('xsl').value = xe; $('xval').textContent = xe;
  const ym = xe + 1, ymx = Math.max(ym, Math.min(p, n));
  $('ysl').min = ym; $('ysl').max = ymx; ye = Math.max(ym, Math.min(ye, ymx)); $('ysl').value = ye; $('yval').textContent = ye;
}

function parts() { return { x: str.slice(0, xe), y: str.slice(xe, ye), z: str.slice(ye) }; }
function pumped(i) { const { x, y, z } = parts(); return x + y.repeat(i) + z; }
function mkCell(ch, cls, sm) { const s = sm ? 26 : 36, r = sm ? 5 : 7, fs = sm ? 12 : 16; return `<span class="${cls}${sm ? ' pcell' : ' char-cell'}" style="width:${s}px;height:${s}px;border-radius:${r}px;font-size:${fs}px;">${ch}</span>`; }

function render() {
  const l = gl(), n = str.length;
  const { x, y, z } = parts();
  const e = $('serr');
  e.textContent = !str ? '' : n < p ? `Length ${n} < p=${p}. Need at least ${p} characters.` : !l.chk(str) ? `"${str}" is not in this language.` : '';

  if (!str) { $('str-viz').innerHTML = '<span class="empty">Enter or generate a string to begin</span>'; }
  else { let h = ''; for (let i = 0; i < str.length; i++) { const c = i < xe ? 'cx' : i < ye ? 'cy' : 'cz'; h += `<div class="char-col">${mkCell(str[i], c, false)}<span class="cidx">${i}</span></div>`; } $('str-viz').innerHTML = h; }

  $('xinfo').textContent = `x="${x || 'ε'}" (${x.length})`;
  $('yinfo').textContent = `y="${y || 'ε'}" (${y.length})`;
  $('zinfo').textContent = `z="${z || 'ε'}" (${z.length})`;

  const xyL = x.length + y.length, xyOk = xyL <= p, yOk = y.length >= 1;
  $('crow').innerHTML = `<span class="${xyOk ? 'cok' : 'cng'}">|xy|=${xyL} ${xyOk ? '≤' : '>'} p=${p} ${xyOk ? '✓' : '✗'}</span><span class="${yOk ? 'cok' : 'cng'}">|y|=${y.length} ${yOk ? '≥' : '<'} 1 ${yOk ? '✓' : '✗'}</span>`;

  const valid = str && n >= p && l.chk(str) && y.length >= 1 && xyL <= p;
  if (!valid) { $('pump-results').innerHTML = '<span class="empty">Fix the string and decomposition to see pumping results.</span>'; }
  else {
    let h = '';
    for (let i = 0; i <= 4; i++) {
      const ps = pumped(i), inL = l.chk(ps);
      let cells = '';
      for (const ch of x) cells += mkCell(ch, 'cx', true);
      for (const ch of y.repeat(i)) cells += mkCell(ch, 'cy', true);
      for (const ch of z) cells += mkCell(ch, 'cz', true);
      if (!cells) cells = '<span style="font-family:\'Courier New\',monospace;font-size:12px;color:var(--text2);">ε</span>';
      const ol = i === 1 ? ' <span class="orglbl">← original</span>' : '';
      h += `<div class="prow"><span class="pi">i=${i}</span><div class="pstr">${cells}</div><span><span class="badge ${inL ? 'bok' : 'bng'}">${inL ? '✓ in L' : '✗ not in L'}</span>${ol}</span></div>`;
    }
    $('pump-results').innerHTML = h;
  }

  if (!str || n === 0) { $('verdict').innerHTML = '<span style="color:var(--text3);font-style:italic;font-size:.875rem;">Enter a string to begin the demonstration.</span>'; return; }
  if (n < p) { $('verdict').innerHTML = `<span style="font-family:sans-serif;font-size:.875rem;color:var(--text2);">String length ${n} &lt; p=${p}. Enter a longer string or decrease p.</span>`; return; }
  if (!l.chk(str)) { $('verdict').innerHTML = `<span style="font-family:sans-serif;font-size:.875rem;color:var(--ng-text);">"${str}" &notin; L. The string must be in the language.</span>`; return; }
  if (y.length === 0) { $('verdict').innerHTML = `<span style="font-family:sans-serif;font-size:.875rem;color:var(--ng-text);">|y|=0 — y must be non-empty. Adjust the sliders.</span>`; return; }
  if (xyL > p) { $('verdict').innerHTML = `<span style="font-family:sans-serif;font-size:.875rem;color:var(--ng-text);">|xy|=${xyL} &gt; p=${p}. Adjust sliders so |xy| &le; p.</span>`; return; }

  const res = [0, 1, 2, 3, 4].map(i => l.chk(pumped(i)));
  const allOk = res.every(Boolean), fi = res.findIndex(v => !v);
  if (l.isR) {
    $('verdict').innerHTML = allOk
      ? `<span class="badge bok" style="margin-right:8px;">Pumping holds ✓</span> All xy<sup>i</sup>z &isin; L for this decomposition. Since L is regular, the pumping lemma <em>guarantees</em> this for every valid decomposition. Try adjusting x and y to see it always works.`
      : `<span class="badge bwa" style="margin-right:8px;">Unexpected failure</span> Some pumped strings fell outside L — double-check the string or language definition.`;
  } else {
    $('verdict').innerHTML = !allOk
      ? `<span class="badge bng" style="margin-right:8px;">Pumping fails ✗</span> xy<sup>${fi}</sup>z &notin; L — the pumping lemma is <strong>violated</strong> for this decomposition! Since L is not regular, for <em>any</em> valid decomposition there always exists an i that breaks membership. This is how we prove L cannot be regular.`
      : `<span class="badge bwa" style="margin-right:8px;">Holds here</span> Pumping works for this decomposition, but L is still not regular. Try a different decomposition — e.g. let y span across the a/b boundary for aⁿbⁿ.`;
  }
}