const api = typeof browser !== 'undefined' ? browser : chrome;
const listEl = document.getElementById('list');
const countEl = document.getElementById('count');

let savedItems = [];

function render() {
  countEl.textContent = `${savedItems.length} item${savedItems.length === 1 ? '' : 's'}`;
  listEl.innerHTML = '';

  if (!savedItems.length) {
    listEl.innerHTML = '<div class="item" style="color:#94a3b8">Highlight text on any page and click ⚡ Grab.</div>';
    return;
  }

  savedItems.slice().reverse().forEach((item) => {
    const div = document.createElement('div');
    div.className = 'item';
    div.textContent = item.text.length > 140 ? item.text.slice(0, 140) + '…' : item.text;
    listEl.appendChild(div);
  });
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

api.storage.local.get({ items: [] }, (res) => {
  savedItems = res.items;
  render();
});

document.getElementById('exp-json').addEventListener('click', () => {
  if (!savedItems.length) return;
  downloadFile(JSON.stringify(savedItems, null, 2), 'cpy-export.json', 'application/json');
});

document.getElementById('exp-csv').addEventListener('click', () => {
  if (!savedItems.length) return;
  const header = 'text,title,url,savedAt\n';
  const rows = savedItems.map((i) =>
    [i.text, i.title, i.url, i.savedAt]
      .map((val) => `"${String(val || '').replace(/"/g, '""')}"`)
      .join(',')
  ).join('\n');
  downloadFile(header + rows, 'cpy-export.csv', 'text/csv');
});

document.getElementById('exp-txt').addEventListener('click', () => {
  if (!savedItems.length) return;
  const txt = savedItems.map((i, idx) => `[${idx + 1}] ${i.text}\nSource: ${i.url}`).join('\n\n---\n\n');
  downloadFile(txt, 'cpy-export.txt', 'text/plain');
});

document.getElementById('exp-pdf').addEventListener('click', () => {
  if (!savedItems.length) return;
  const win = window.open('', '_blank');
  const html = savedItems.map((i) => `<p style='margin-bottom:16px;font-family:sans-serif;'>${i.text.replace(/</g, '&lt;')}</p>`).join('<hr>');
  win.document.write(`<html><head><title>CPY Export</title></head><body>${html}</body></html>`);
  win.document.close();
  win.print();
});

document.getElementById('clear').addEventListener('click', () => {
  savedItems = [];
  api.storage.local.set({ items: [] }, render);
});
