(() => {
  const panel = document.querySelector('#ratio-calculator');
  const fields = Array.from(panel.querySelectorAll('input'));
  const output = panel.querySelector('output');
  function calculate() {
    const [price, material, minutes, rate] = fields.map(input => input.valueAsNumber);
    if (fields.some(input => !input.validity.valid)) {
      output.textContent = 'Fill in all four amounts. Minutes and hourly cost must be positive.';
      return;
    }
    const unit = price - material;
    const hourly = unit * 60 / minutes;
    const ratio = hourly / rate;
    const money = n => n.toLocaleString('en-GB',{style:'currency',currency:'GBP'});
    const label = Math.abs(ratio-1) < 1e-9 ? 'Equal to hourly factory cost.' :
      ratio > 1 ? 'Above hourly factory cost.' : 'Below hourly factory cost.';
    output.textContent = money(unit)+' per unit × 60 ÷ '+minutes+' min = '+money(hourly)+' per hour. '+
      money(hourly)+' ÷ '+money(rate)+' = '+ratio.toFixed(2)+'. '+label;
  }
  panel.addEventListener('input', calculate);
  panel.querySelector('button').addEventListener('click', () => {
    fields.forEach(field => field.value = field.defaultValue);
    calculate();
  });
  panel.hidden = false;
  calculate();
})();
