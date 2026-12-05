(() => {
  'use strict';
  const links = document.querySelectorAll('[data-screen-preview]');
  if (!links.length || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const viewer = document.createElement('dialog');
  viewer.className = 'screen-viewer';
  viewer.setAttribute('aria-labelledby', 'screen-viewer-title');
  viewer.innerHTML = `
    <div class="screen-toolbar">
      <h2 id="screen-viewer-title"></h2>
      <div class="screen-controls">
        <button type="button" aria-pressed="false" aria-controls="screen-viewer-image">Actual size</button>
        <button type="button" data-close autofocus>Close</button>
      </div>
    </div>
    <div class="screen-canvas" id="screen-viewer-image" role="region" aria-label="Screenshot" tabindex="0"><img alt=""></div>`;
  document.body.append(viewer);

  const heading = viewer.querySelector('h2');
  const canvas = viewer.querySelector('.screen-canvas');
  const image = canvas.querySelector('img');
  const zoom = viewer.querySelector('[aria-pressed]');
  let opener;

  function setActualSize(active) {
    zoom.setAttribute('aria-pressed', String(active));
    canvas.classList.toggle('actual-size', active);
    canvas.scrollTop = 0;
    canvas.scrollLeft = 0;
  }

  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const figure = link.closest('figure');
      const thumbnail = figure.querySelector('img');
      heading.textContent = figure.querySelector('figcaption span').textContent;
      image.alt = thumbnail.alt;
      image.src = thumbnail.currentSrc || link.href;
      opener = link;
      setActualSize(false);
      viewer.showModal();
      event.preventDefault();
    });
  }

  zoom.addEventListener('click', () => setActualSize(zoom.getAttribute('aria-pressed') !== 'true'));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => opener?.focus({preventScroll: true}));
})();
