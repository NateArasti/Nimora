export function fitCards(root) {
  for (const card of root.querySelectorAll('.game-card')) {
    if (!card.clientWidth) continue;
    let overflow = false;
    for (const title of card.querySelectorAll('.nimora-cards-header .card-text-field')) {
      if (!title.clientWidth) continue;
      title.style.fontSize = '';
      const size = parseFloat(getComputedStyle(title).fontSize);
      let scale = 1;
      while (title.scrollWidth > title.clientWidth + 1 && scale > .6) {
        scale = Math.max(.6, scale - .025);
        title.style.fontSize = `${size * scale}px`;
      }
      if (title.scrollWidth > title.clientWidth + 1) overflow = true;
    }
    const description = card.querySelector('.nimora-cards-description');
    if (description?.clientHeight) {
      const { paddingTop, paddingBottom } = getComputedStyle(description);
      const properties = description.querySelector('.nimora-cards-properties');
      const text = description.querySelector('.nimora-cards-body');
      const available = description.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) - (properties?.offsetHeight || 0);
      const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
      if (text.scrollHeight > available + 1 || text.scrollWidth > text.clientWidth + 1) overflow = true;
      card.style.setProperty('--description-lines', Math.max(1, Math.floor(available / lineHeight)));
    }
    card.toggleAttribute('data-overflow', overflow);
  }
}
