// Keeps every ⓘ on the same line as what comes before it (mobile polish, D-109). Narrow screens otherwise wrap the
// icon alone onto a new line. The last word of the preceding text (or a preceding inline element such as a chip) and
// the icon go into one no-wrap span; nothing else moves.
export function glueInfoIcons(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('.info:not([data-glued])').forEach((info) => {
    info.dataset.glued = '';
    // In a flex or grid parent the text and the icon are separate items already laid out side by side.
    const parent = info.parentElement;
    if (!parent || /flex|grid/.test(getComputedStyle(parent).display)) return;
    const prev = info.previousSibling;
    if (!prev) return;
    const glue = document.createElement('span');
    glue.className = 'info-glue';
    if (prev.nodeType === Node.TEXT_NODE) {
      const text = prev.textContent ?? '';
      const m = text.match(/(\S+)(\s*)$/);
      if (!m || m[1].length > 24) return;
      prev.textContent = text.slice(0, text.length - m[0].length);
      glue.append(document.createTextNode(m[1] + m[2]));
    } else if (prev instanceof HTMLElement && getComputedStyle(prev).display.startsWith('inline') && !prev.classList.contains('info-glue')) {
      if (prev.offsetWidth > 200) return;
      prev.replaceWith(glue);
      glue.append(prev);
    } else return;
    info.replaceWith(glue);
    glue.append(info);
  });
}
