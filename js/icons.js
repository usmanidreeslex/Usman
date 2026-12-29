/* Skill icons, drawn here as app-style tiles. A tool that is not listed gets its first two letters. */
(() => {
  /* rounded app tile with a soft top shine and a thin edge */
  const tile = (background, art, defs = '') =>
    `<svg viewBox="0 0 64 64" aria-hidden="true">${defs}` +
    `<rect x="1" y="1" width="62" height="62" rx="16" fill="${background}"/>${art}` +
    '<path d="M1 24v-7C1 8 8 1 17 1h30c9 0 16 7 16 16v7C46 33 18 33 1 24z" fill="#fff" opacity=".1"/>' +
    '<rect x="2" y="2" width="60" height="60" rx="15" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/></svg>';
  const letters = (text, colour) =>
    `<text x="32" y="43" text-anchor="middle" font-family="Outfit,'Segoe UI',sans-serif" font-weight="700" font-size="30" fill="${colour}">${text}</text>`;

  const icons = {
    'Photoshop': { glow: '#31a8ff', use: 'Photo editing', svg: tile('#001e36', letters('Ps', '#31a8ff')) },
    'Illustrator': { glow: '#ff9a00', use: 'Logos and vectors', svg: tile('#330000', letters('Ai', '#ff9a00')) },
    'Premiere Pro': { glow: '#9999ff', use: 'Video editing', svg: tile('#00005b', letters('Pr', '#a8a8ff')) },
    'After Effects': { glow: '#cf96fd', use: 'Motion graphics', svg: tile('#1f0040', letters('Ae', '#d6a3ff')) },
    /* the app's own icon, taken from the DaVinci Resolve installed on this computer */
    'DaVinci Resolve': {
      glow: '#6ec8ff', use: 'Editing and colour',
      svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><image href="images/icons/davinci-resolve.png" x="-6.9" y="-6.9" width="77.8" height="77.8"/></svg>'
    },
    'CapCut': {
      glow: '#ffffff', use: 'Short videos',
      svg: tile('#0c0c10',
        '<g fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M50 20 14 39v3.500a4 4 0 0 0 4 4h18a4 4 0 0 0 4-4V40"/><path d="M50 44 14 25v-3.500a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4V24"/></g>')
    },
    'Canva': {
      glow: '#00c4cc', use: 'Quick posts',
      svg: tile('url(#canva-bg)',
        '<path d="M43 24.500C40 15.500 23 18 20 34c-3 15 14 20 25 7" fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/>',
        '<defs><linearGradient id="canva-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c4cc"/><stop offset="1" stop-color="#7d2ae8"/></linearGradient></defs>')
    }
  };

  window.toolIcon = name => icons[name] || {
    glow: '#ffc53d', use: '',
    svg: tile('#2a2405', letters(name.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2), '#ffc53d'))
  };
})();
