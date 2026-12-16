// Print cards and QR pictures: shared by the owner's page and the dashboard.

/** A print card as a 300 dpi picture: opens on every phone, goes on WhatsApp, and any printer shop can use it. */
export async function cardPicture(src) {
  const svg = await (await fetch(src)).text();
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = 1240; c.height = 1748;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('picture'))), 'image/png'));
}

export function saveAs(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.append(a); a.click(); a.remove(); }

export async function saveCard(src, name) {
  try { const u = URL.createObjectURL(await cardPicture(src)); saveAs(u, name + '.png'); setTimeout(() => URL.revokeObjectURL(u), 1e4); }
  catch { saveAs(src, name + '.svg'); }
}

/** Opens the card alone in a new tab and prints it at its real size. Returns false when the browser blocked the tab. */
export function printCard(src, title) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.title = title;
  const s = w.document.createElement('style'); s.textContent = '@page{size:105mm 148mm;margin:0}body{margin:0}img{display:block;width:105mm;height:148mm}';
  const i = w.document.createElement('img'); i.onload = () => { w.focus(); w.print(); }; i.src = new URL(src, document.baseURI).href;
  w.document.head.append(s); w.document.body.append(i);
  return true;
}
