(() => {
  const input = document.getElementById('term');
  const sets = Array.from(document.querySelectorAll('.topic-set'));
  const normal = text => text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/\b(paper|part|group) *(\d+)\b/g,'$1$2');
  const records = sets.map(section => ({
    section,
    rows:Array.from(section.querySelectorAll('article'),item=>({
      item, text:normal(section.querySelector('h2').textContent+' '+Array.from(item.querySelectorAll('a'),link=>link.textContent).join(' '))
    }))
  }));
  function search() {
    const words = normal(input.value).split(/\s+/);
    let count = 0;
    for (const {section,rows} of records) {
      for (const {item,text} of rows) {
        item.hidden = !words.every(w=>/^(?:paper|part|group)\d+$/.test(w) ? text.split(' ').includes(w) : text.includes(w));
        if (!item.hidden) count++;
      }
      section.hidden=rows.every(({item})=>item.hidden);
    }
    document.getElementById('matches').textContent=count ? count+' practice '+(count===1?'set':'sets') : 'No matches. Try a subject such as costing or audit.';
  }
  input.addEventListener('input',search);
  document.getElementById('finder').hidden=false;
  search();
})();
