(() => {
  const sets = document.querySelectorAll('.quick-set');
  const event = name => window.neuyiAnalytics?.track(name,{course:'cma-india'});
  function openLevel(){
    const level=Array.from(sets).find(d=>'#'+d.id===location.hash);
    if(level) {
      level.open=true;
      level.scrollIntoView({block:'start'});
    }
  }
  for(const set of sets) {
    const fields=Array.from(set.querySelectorAll('fieldset'));
    const button=set.querySelector('button');
    const score=set.querySelector('.quick-score');
    let graded=false,started=false;
    button.hidden=false;
    set.addEventListener('change',e=>{
      if(!graded && !started && e.target.type==='radio'){
        started=true;
        event('practice_started');
      }
    });
    button.addEventListener('click',()=>{
      let total=0,skipped=0;
      if (!graded && !fields.some(f=>f.querySelector(':checked'))) {
        score.hidden=false;
        score.textContent='Choose an answer before checking your score.';
        score.focus();
        return;
      }
      for(const field of fields) {
        const radios=Array.from(field.querySelectorAll('input'));
        const picked=radios.find(r=>r.checked);
        const right=radios[Number(field.dataset.correct)];
        const correct=right===picked;
        if(correct) total++;
        if(!picked) skipped++;
        const solution=field.querySelector('details');
        solution.querySelector('summary').textContent=graded?'Check the working':
          (correct?'Correct':picked?'Incorrect':'Skipped')+' · Worked answer';
        solution.open=!graded&&!correct;
        for(const r of radios) {
          r.disabled=!graded;
          if(graded) r.checked=false;
          r.parentElement.classList.toggle('right', !graded && r===right);
          r.parentElement.classList.toggle('wrong', !graded && r===picked && !correct);
        }
      }
      graded=!graded;
      button.textContent=graded?'Try again':'Check my score';
      score.hidden=!graded;
      if(graded){
        score.textContent=total+' / 5 correct · '+(5-total-skipped)+' incorrect · '+skipped+' skipped';
        score.focus({preventScroll:true});
        event('practice_completed');
      } else {
        started=false;
        fields[0].querySelector('input').focus({preventScroll:true});
      }
      set.scrollIntoView({block:'start'});
    });
  }
  window.addEventListener('hashchange',openLevel);
  openLevel();
})();
