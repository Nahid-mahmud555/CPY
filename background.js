const api = typeof browser !== 'undefined' ? browser : chrome;

api.runtime.onInstalled.addListener(() => {
  api.contextMenus.create({
    id: 'cpy-grab-selection',
    title: '⚡ Grab with CPY',
    contexts: ['selection']
  });
});

api.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'cpy-grab-selection' || !info.selectionText) return;

  const text = info.selectionText.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) return;

  api.storage.local.get({ items: [] }, (res) => {
    const items = res.items || [];
    if (!items.some((item) => item.text === text)) {
      items.push({
        text,
        url: tab?.url || info.pageUrl || '',
        title: tab?.title || '',
        savedAt: new Date().toISOString()
      });
      api.storage.local.set({ items });
    }
  });
});
