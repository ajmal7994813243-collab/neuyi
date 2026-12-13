(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const label = (params.get('src') || '').toLowerCase();
  // Only propagate known campaign fields. Never forward arbitrary landing parameters.
  const campaign = new URLSearchParams();
  const courses = new Map([['dec26_acca_revision','acca'],['dec26_cma_india_revision','cma'],
    ['dec26_cma_us_revision','us'],['cma_us_daily_mock','cma_us']]);
  const tag = params.get('utm_campaign');
  const medium = params.get('utm_medium');
  const creative = params.get('utm_content') || '';
  let inferred = 'direct';
  if (params.get('utm_source') === 'instagram' && ['organic_social','paid_social'].includes(medium) && courses.has(tag)) {
    campaign.set('utm_source','instagram');
    campaign.set('utm_medium',medium);
    campaign.set('utm_campaign',tag);
    if (/^(?:bio|d(?:0?[1-9]|[12][0-9]|30)(?:_(?:ml|en)(?:_india)?)?|pm_variance|cma_cost_sheet|challenge)$/.test(creative))
      campaign.set('utm_content',creative);
    inferred = [medium==='paid_social'?'meta':'ig', courses.get(tag), campaign.get('utm_content') || 'challenge'].join('_');
  }
  const source = /^(?:ig|meta|yt|wa|tg|li|campus|qa)[_-][a-z0-9_-]{1,33}$|^score_card$/.test(label) ? label : inferred;
  if (source !== 'direct') {
    for (const a of document.querySelectorAll('a[href]')) {
      const dest = new URL(a.href,location.href);
      if (dest.origin !== location.origin && !(dest.origin === 'https://commerce.neuyi.in' && ['/signup','/login'].includes(dest.pathname))) continue;
      if (dest.origin === location.origin && (dest.pathname === location.pathname && dest.hash || !dest.pathname.endsWith('/'))) continue;
      dest.searchParams.set('src', source);
      campaign.forEach((value,key)=>dest.searchParams.set(key,value));
      a.href=dest.href;
    }
  }
  const track = document.body.dataset.challengeTrack;
  const path = location.pathname;
  const sampleCourse = track || (path === '/' || path.startsWith('/learn/acca-') ? 'acca'
    : path.startsWith('/learn/cma-') ? 'cma-india'
    : path.startsWith('/learn/ca-') ? 'ca'
    : path.startsWith('/learn/cs-') ? 'cs'
    : path.startsWith('/learn/ea-') ? 'ea'
    : path.startsWith('/learn/commerce-') ? 'commerce' : undefined);
  let sampleReported = false;
  function sampleOpened() {
    record('sample');
    if (!sampleReported && window.neuyiAnalytics && sampleCourse) {
      sampleReported = true;
      window.neuyiAnalytics.track('sample_answered', { course: sampleCourse });
    }
  }
  let visit;
  if (track && typeof crypto.randomUUID === 'function') {
    const key = `neuyi-challenge:${track}:${source}`;
    try {
      visit = sessionStorage.getItem(key) || crypto.randomUUID();
      sessionStorage.setItem(key, visit);
    } catch {
      visit = crypto.randomUUID();
    }
  }

  function record(stage) {
    if (!visit || location.origin !== 'https://neuyi.in') return;
    const event = new URLSearchParams({visit, track, src:source, stage});
    void fetch(`https://commerce.neuyi.in/api/challenge-funnel?${event}`, {
      method:'GET', credentials:'omit', keepalive:true,
    }).catch(() => {});
  }
  record('visit');
  document.querySelectorAll('[data-challenge-link]').forEach(link => {
    const url = new URL(link.href);
    const next = url.searchParams.get('next');
    if (next) {
      const challenge = new URL(next, url.origin);
      if (source !== 'direct') challenge.searchParams.set('src', source);
      url.searchParams.set('next', challenge.pathname + challenge.search);
      if (visit && location.origin === 'https://neuyi.in') url.searchParams.set('visit', visit);
    } else if (source !== 'direct') {
      url.searchParams.set('src', source);
    }
    link.href = url.href;
    const target = next || url.pathname;
    const clickedCourse = url.searchParams.get('course') || (
      target.includes('cma-challenge/us') || target.includes('cma-us-') ? 'cma-us'
      : target.includes('cma-') ? 'cma-india' : target.includes('acca-') ? 'acca' : track);
    link.addEventListener('click', () => {
      if (!clickedCourse) return;
      const action = url.origin === location.origin && /paper-\d+|group-[12]|part-[12]|-mock-exam/.test(url.pathname)
        ? 'practice_opened' : 'challenge_click';
      window.neuyiAnalytics?.track(action, { course: clickedCourse });
      if (url.pathname === '/signup') window.neuyiAnalytics?.track('signup_opened', {course:clickedCourse});
    });

  });

  const istDay = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  document.querySelectorAll('[data-exam-date]').forEach(countdown => {
    const days = Math.round((Date.parse(countdown.dataset.examDate) - Date.parse(istDay)) / 86_400_000);
    const end = countdown.dataset.examEnd;
    if (!Number.isFinite(days) || days < 0 && (!end || istDay > end)) return;
    const exam = countdown.dataset.examName || 'the December exam';
    countdown.querySelector('[data-days-left]').textContent = days < 0 ? exam + ' · in progress' : days === 0 ? `Today is the start of ${exam}` : `${days} ${days === 1 ? 'day' : 'days'} until ${exam}`;
    countdown.hidden = false;
  });

  const weekly = document.querySelector('[data-weekly-mocks]');
  if (weekly && location.origin === 'https://neuyi.in') {
    void fetch('https://commerce.neuyi.in/api/public-mock-activity', {credentials: 'omit'})
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        const count = data?.submittedLastSevenDays;
        if (!Number.isSafeInteger(count) || count < 5) return;
        weekly.textContent = count.toLocaleString('en-IN') + ' challenge mocks submitted in the past 7 days';
        weekly.hidden = false;
      })
      .catch(() => {});
  }

  document.querySelectorAll('[data-quiz]').forEach(quiz => {
    const button = quiz.querySelector('[data-check-answer]');
    const feedback = quiz.querySelector('[data-feedback]');
    const inputs = [...quiz.querySelectorAll('input[type=radio]')];
    button.addEventListener('click', () => {
      const choice = quiz.querySelector('input:checked');
      feedback.hidden = false;
      if (!choice) {
        feedback.dataset.state = 'unanswered';
        feedback.textContent = 'Choose an answer to check it.';
        inputs[0]?.focus();
        return;
      }
      sampleOpened();
      const correct = choice.value === quiz.dataset.answer;
      for (const input of inputs) {
        const label = input.closest('label');
        if (input.value === quiz.dataset.answer) label.dataset.result = 'correct';
        else if (input.checked) label.dataset.result = 'incorrect';
        else delete label.dataset.result;
      }
      feedback.dataset.state = correct ? 'correct' : 'incorrect';
      const answer = quiz.dataset.answer;
      const ending = /[.!?]$/.test(answer) ? '' : '.';
      feedback.textContent = `${correct ? 'Correct.' : 'The answer is ' + answer + ending} ${quiz.dataset.explanation}`;
    });
    quiz.addEventListener('change', () => {
      feedback.hidden = true;
      for (const label of quiz.querySelectorAll('[data-result]')) delete label.dataset.result;
    });
    quiz.querySelector('[data-answer-reveal]')?.addEventListener('toggle', event => {
      if (event.currentTarget.open) sampleOpened();
    });
  });
})();
