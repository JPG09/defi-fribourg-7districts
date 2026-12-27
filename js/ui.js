export const GameUI = (() => {
  const COLORS = { 1: '#ef4444', 2: '#3b82f6', 3: '#10b981', 4: '#f59e0b' };
  function renderPegs(containerId, arr, len = 4) {
    const box = document.getElementById(containerId);
    if (!box) return;
    box.innerHTML = '';
    for (let i = 0; i < len; i++) {
      const d = document.createElement('div');
      if (arr[i]) {
        d.className = 'peg'; d.style.background = COLORS[arr[i]];
        d.style.color = arr[i] === 4 ? '#090d16' : '#fff'; d.textContent = arr[i];
      } else { d.className = 'peg empty'; d.textContent = '•'; }
      box.appendChild(d);
    }
  }
  function appendHistoryRow(attemptNum, guess, ok, mid) {
    const row = document.createElement('div');
    row.className = 'row';
    const pHTML = '<div class="pegs">' + guess.map(n => `<div class="peg" style="background:${COLORS[n]};color:${n===4?'#090d16':'#fff'}">${n}</div>`).join('') + '</div>';
    const hHTML = '<div class="hints">' + '<div class="h-dot ok"></div>'.repeat(ok) + '<div class="h-dot mid"></div>'.repeat(mid) + '<div class="h-dot"></div>'.repeat(Math.max(0, guess.length - ok - mid)) + '</div>';
    row.innerHTML = `<span class="row-id">#${attemptNum}</span>${pHTML}${hHTML}`;
    const board = document.getElementById('board');
    board.appendChild(row); board.scrollTop = board.scrollHeight;
  }
  function updateDistrictBar(stage) {
    if (document.getElementById('districtName')) document.getElementById('districtName').textContent = stage.name;
    if (document.getElementById('kmProgress')) document.getElementById('kmProgress').textContent = `${stage.km} / 180 km`;
    if (document.getElementById('districtBar')) document.getElementById('districtBar').style.width = `${Math.max(14, Math.round((stage.km / 180) * 100))}%`;
  }
  function setBanner(type, text) {
    const b = document.getElementById('banner');
    b.className = type ? `banner ${type}` : 'banner';
    b.innerHTML = text || '';
  }
  function shakeApp() {
    const app = document.getElementById('appBox');
    app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake');
  }
  function renderAITable(remaining, suggestions, onSelect) {
    document.getElementById('aiCount').textContent = `${remaining} possibilité(s)`;
    const tbody = document.getElementById('aiRows');
    tbody.innerHTML = '';
    suggestions.forEach(item => {
      const tr = document.createElement('tr'); tr.style.cursor = 'pointer';
      const pills = item.code.map(n => `<span style="display:inline-block;width:20px;height:20px;line-height:20px;text-align:center;border-radius:50%;background:${COLORS[n]};color:${n===4?'#090d16':'#fff'};font-weight:bold;font-size:0.75rem;margin-right:3px">${n}</span>`).join('');
      tr.innerHTML = `<td style="padding:5px">${pills}</td><td style="padding:5px;color:#38bdf8;font-weight:bold">${item.prob}</td><td style="padding:5px;color:#94a3b8;font-size:0.75rem">${item.tag}</td>`;
      tr.addEventListener('click', () => onSelect(item.code));
      tbody.appendChild(tr);
    });
  }
  return { renderPegs, appendHistoryRow, updateDistrictBar, setBanner, shakeApp, renderAITable };
})();
