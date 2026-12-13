(() => {
  const box = document.querySelector('.paper-box');
  const review = document.querySelector('#solutions');
  const questions = Array.from(review.querySelectorAll('details'), el => ({
    el, prompt:el.querySelector('strong').textContent, options:Array.from(el.querySelectorAll('li'), o => o.textContent),
    right:Number(el.dataset.right)
  }));
  const $ = q => box.querySelector(q);
  const run = $('.paper-run'), result = $('#score'), start = $('#begin');
  const track = action => window.neuyiAnalytics?.track(action, { course:document.body.dataset.challengeTrack });
  const list=document.createElement('nav');
  list.className='review-list';
  list.setAttribute('aria-label','Topics to revise');
  $('#score [role=status]').after(list);
  let index, answers, deadline, interval;
  const display = () => {
    const q = questions[index];
    $('#counter').textContent = 'Question ' + (index+1) + ' of ' + questions.length;
    $('progress').value = index+1;
    $('legend').textContent = q.prompt;
    $('.options').replaceChildren(...q.options.map((text,i) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'response';
      input.checked = answers[index]===i;
      input.onchange = () => { if(Date.now()>=deadline) return finish(true); answers[index]=i; };
      label.append(input, text);
      return label;
    }));
    $('#prev').disabled = index === 0;
    $('#next').textContent = index+1 === questions.length ? 'See results' : 'Next';
    $('legend').focus();
  };
  function finish(expired) {
    if (run.hidden) return;
    clearInterval(interval);
    run.hidden = true;
    let count=0, skipped=0;
    list.replaceChildren();
    questions.forEach((q,i) => {
      const correct=answers[i]===q.right;
      if(correct) count++;
      else {
        if(answers[i]==null) skipped++;
        const link=document.createElement('a');
        link.href='#'+q.el.id;
        link.textContent=q.el.querySelector('summary span').textContent.replace(/^\d+\s+/,'');
        link.addEventListener('click',()=>{ q.el.open=true; q.el.querySelector('summary').focus(); });
        list.append(link);
      }
      q.el.dataset.mark = correct ? 'Correct' : answers[i] == null ? 'Skipped' : 'Review';
      q.el.querySelector('.your-answer').textContent = answers[i] == null ? 'No answer selected' : 'Your answer · '+q.options[answers[i]];
      q.el.open = !correct;
    });
    result.hidden = review.hidden = false;
    $('#score h2').textContent = count + ' / ' + questions.length + ' correct';
    $('#score [role=status]').textContent = (expired ? 'Time is up. ' : '') + (count===questions.length ? 'Full marks. Try a full mock next.' : 'Review the questions below, then try again.');
    if (count < questions.length) {
      $('#score [role=status]').textContent=(expired?'Time is up. ':'')+(questions.length-count-skipped)+' incorrect · '+skipped+' skipped. Select a topic to review your answer.';
    }
    list.hidden=count===questions.length;
    result.focus({preventScroll:true});
    box.scrollIntoView({block:'start'});
    track('practice_completed');
  }
  function tick() {
    const left=Math.ceil((deadline-Date.now())/1000);
    if(left<=0) return finish(true);
    $('#clock').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  }
  function begin() {
    index=0;
    answers=[];
    deadline=Date.now()+Number(box.dataset.minutes)*60000;
    $('.paper-intro').hidden=review.hidden=result.hidden=true;
    run.hidden=false;
    tick();
    interval=setInterval(tick,500);
    display();
    box.scrollIntoView({block:'start'});
    track('practice_started');
  }
  $('#prev').onclick=()=>{if(Date.now()>=deadline) return finish(true); if(index>0){index--;display();}};
  $('#next').onclick=()=>{
    if(Date.now()>=deadline) return finish(true);
    if(index===questions.length-1) return finish(false);
    index++;
    display();
  };
  start.onclick=$('#retry').onclick=begin;
  start.hidden=false;
})();

function revealTopic(){
  if (!/^#q[1-9][0-9]?$/.test(location.hash)) return;
  const question=document.getElementById(location.hash.slice(1));
  if(question && !question.closest('section').hidden) {
    question.open=true;
    question.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',revealTopic);
revealTopic();
