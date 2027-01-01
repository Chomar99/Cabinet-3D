// Met à jour un bloc sans clignoter : on garde les éléments déjà là et ce que la personne est en train d'écrire.
function copier(a, b) {
  for (const x of [...a.attributes]) if (!b.hasAttribute(x.name) && x.name !== 'open') a.removeAttribute(x.name);
  for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  if (a.tagName === 'INPUT' && a !== document.activeElement && a.value !== (b.getAttribute('value') ?? '')) a.value = b.getAttribute('value') ?? '';
  enfants(a, b);
}
function enfants(a, b) {
  const A = [...a.childNodes], B = [...b.childNodes];
  B.forEach((n, i) => { const o = A[i]; if (!o) a.append(n); else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) o.replaceWith(n); else if (n.nodeType === 3) { if (o.data !== n.data) o.data = n.data; } else copier(o, n); });
  A.slice(B.length).forEach(n => n.remove());
}
export function maj(el, html, cle = '') {
  if (el.__html === html && el.__cle === cle) return;
  if (el.__cle !== cle) { el.innerHTML = html; el.scrollTop = 0; } else { const t = document.createElement('template'); t.innerHTML = html; enfants(el, t.content); }
  el.__html = html; el.__cle = cle;
}
