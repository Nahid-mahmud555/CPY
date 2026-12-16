(() => {
  const api = typeof browser !== 'undefined' ? browser : chrome;
  let bubble = null;
  let timer = null;

  function cleanText(raw) {
    return raw
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function removeBubble() {
    if (bubble) {
      bubble.remove();
      bubble = null;
    }
  }

  function renderBubble() {
    const selection = window.getSelection();
    const text = cleanText(selection ? selection.toString() : '');

    if (!text || !selection.rangeCount) {
      removeBubble();
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    removeBubble();

    bubble = document.createElement('button');
    bubble.id = 'cpy-grab-bubble';
    bubble.type = 'button';
    bubble.textContent = '⚡ Grab';

    const topPos = Math.max(8, window.scrollY + rect.top - 40);
    const leftPos = Math.max(8, Math.min(window.innerWidth - 110, window.scrollX + rect.left));

    bubble.style.top = `${topPos}px`;
    bubble.style.left = `${leftPos}px`;

    bubble.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();

      api.storage.local.get({ items: [] }, (res) => {
        const items = res.items || [];
        const isDuplicate = items.some((item) => item.text === text);

        if (!isDuplicate) {
          items.push({
            text,
            url: window.location.href,
            title: document.title,
            savedAt: new Date().toISOString()
          });
          api.storage.local.set({ items });
        }

        bubble.textContent = isDuplicate ? '✓ Already saved' : '✓ Saved!';
        setTimeout(() => {
          removeBubble();
          window.getSelection()?.removeAllRanges();
        }, 650);
      });
    });

    (document.body || document.documentElement).appendChild(bubble);
  }

  // Fires reliably after every mouse drag, double-click, or keyboard selection
  document.addEventListener('selectionchange', () => {
    clearTimeout(timer);
    timer = setTimeout(renderBubble, 180);
  });

  // Hide bubble only if user clicks outside both the bubble and active text
  document.addEventListener('pointerdown', (e) => {
    if (bubble && !bubble.contains(e.target)) {
      removeBubble();
    }
  }, true);
})();
