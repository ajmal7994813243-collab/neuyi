(() => {
  'use strict';
  if (location.origin === 'https://neuyi.in') {
    const analytics = document.createElement('script');
    analytics.src = '/neuyi-analytics.js';
    analytics.async = true;
    document.head.append(analytics);
  }
  const profit = document.getElementById('profit-range');
  const capital = document.getElementById('capital-range');
  const money = value => '₹' + new Intl.NumberFormat('en-IN', {maximumFractionDigits:0}).format(value);
  const percent = value => new Intl.NumberFormat('en-IN', {maximumFractionDigits:2}).format(value);
  let currentLearning = 'understand';
  const renderSample = () => {
    if (!profit || !capital) return;
    const operatingProfit = Number(profit.value), capitalEmployed = Number(capital.value);
    if (!Number.isFinite(operatingProfit) || !Number.isFinite(capitalEmployed) || capitalEmployed <= 0 || operatingProfit < 0) return;
    const roce = operatingProfit / capitalEmployed * 100, formattedReturn = percent(roce);
    document.getElementById('profit-value').textContent = money(operatingProfit);
    document.getElementById('capital-value').textContent = money(capitalEmployed);
    profit.setAttribute('aria-valuetext', money(operatingProfit));
    capital.setAttribute('aria-valuetext', money(capitalEmployed));
    document.getElementById('return-value').textContent = formattedReturn + '%';
    document.getElementById('return-meaning').textContent = 'For every ₹100 of capital, the business earns ₹' + formattedReturn + ' in operating profit.';
    document.getElementById('profit-meter').value = Math.min(100, roce);
    document.getElementById('meter-value').textContent = formattedReturn + '%';
    const learning = {
      understand:{chip:'THE CONCEPT',formula:'Operating profit ÷ Capital employed × 100',explanation:'ROCE connects profit to the capital used to earn it. Keep capital fixed and change profit to see the relationship.'},
      practise:{chip:'WORK THROUGH THE NUMBERS',formula:money(operatingProfit)+' ÷ '+money(capitalEmployed)+' × 100 = '+formattedReturn+'%',explanation:'Try doubling both profit and capital. The return stays the same: it compares profit with the capital used, rather than looking at profit alone.'},
      reflect:{chip:'EXPLAIN IT AT WORK',formula:'What does a '+formattedReturn+'% return tell your manager?',explanation:'Compare it with earlier periods and similar businesses using the same definition of capital. More profit does not always mean a better return if capital rises faster. This ratio is one part of the picture.'}
    };
    const content=learning[currentLearning];
    document.querySelector('.preview-chip').textContent=content.chip;
    document.querySelector('.preview-formula').textContent=content.formula;
    document.querySelector('.preview-explanation').textContent=content.explanation;
  };
  [profit,capital].forEach(input=>{if(input)input.addEventListener('input',renderSample);});
  document.querySelectorAll('[data-learning]').forEach(button=>button.addEventListener('click',()=>{
    if(!['understand','practise','reflect'].includes(button.dataset.learning))return;
    currentLearning=button.dataset.learning;
    document.querySelectorAll('[data-learning]').forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
    renderSample();
  }));
  renderSample();
  const header=document.querySelector('.site-header'),toggle=document.querySelector('.menu-toggle'),nav=document.getElementById('site-navigation');
  if(!header||!toggle||!nav)return;
  const closeMenu=()=>{
    if(toggle.getAttribute('aria-expanded')!=='true')return;
    header.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded','false');
    toggle.innerHTML='Menu <span aria-hidden="true">☰</span>';
  };
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';header.classList.toggle('menu-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.innerHTML=open?'Close <span aria-hidden="true">×</span>':'Menu <span aria-hidden="true">☰</span>';});
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
  const closeOutside=event=>{if(!header.contains(event.target))closeMenu();};
  document.addEventListener('click',closeOutside);
  document.addEventListener('focusin',closeOutside);
  window.addEventListener('pagehide',closeMenu);
  const desktop=window.matchMedia('(min-width: 961px)');
  if(desktop.addEventListener)desktop.addEventListener('change',closeMenu);else if(desktop.addListener)desktop.addListener(closeMenu);
})();
