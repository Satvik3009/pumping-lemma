/* ── THEME ── */
const html = document.documentElement;
let theme = localStorage.getItem('pl-theme') || (window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
function applyTheme(t) { html.setAttribute('data-theme', t); document.getElementById('theme-img').src = t === 'dark' ? 'images/daylight.png' : 'images/night-mode.png'; localStorage.setItem('pl-theme', t); }
function toggleTheme() { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(theme); }
applyTheme(theme);

/* ── THEORY EXAMPLE ── */
(function () {
  const exP = 4, xL = 0, yL = 2;
  const s = 'a'.repeat(exP) + 'b'.repeat(exP);
  const dv = document.getElementById('ex-dv');
  if (!dv) return;
  let h = '';
  for (let i = 0; i < s.length; i++) { const c = i < xL ? 'cx' : i < xL + yL ? 'cy' : 'cz'; h += `<span class="ex-ch ${c}">${s[i]}</span>`; }
  dv.innerHTML = h;
  const x = s.slice(0, xL), y = s.slice(xL, xL + yL), z = s.slice(xL + yL);
  document.getElementById('ex-leg').innerHTML =
    `<span><span class="ex-dot" style="background:var(--x-bg);border-color:var(--x-border);"></span>x="${x || 'ε'}"</span>` +
    `<span><span class="ex-dot" style="background:var(--y-bg);border-color:var(--y-border);"></span>y="${y}" (pumped part)</span>` +
    `<span><span class="ex-dot" style="background:var(--z-bg);border-color:var(--z-border);"></span>z="${z}"</span>`;
  const chk = s => { const m = s.match(/^(a+)(b+)$/); return !!m && m[1].length === m[2].length; };
  const pu = i => x + y.repeat(i) + z;
  let rows = '';
  for (let i = 0; i <= 4; i++) {
    const ps = pu(i), inL = chk(ps), ac = (ps.match(/a/g) || []).length, bc = (ps.match(/b/g) || []).length;
    rows += `<tr><td>i = ${i}</td><td>${ps || 'ε'}</td><td>${ac} a's, ${bc} b's</td><td><span class="badge ${inL ? 'bok' : 'bng'}">${inL ? '✓ in L' : '✗ not in L'}</span></td></tr>`;
  }
  document.getElementById('ex-table').innerHTML = `<thead><tr><th>i</th><th>String</th><th>Counts</th><th>In L?</th></tr></thead><tbody>${rows}</tbody>`;
})();