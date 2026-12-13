(() => {
  'use strict';
  const homepage = 'https://neuyi.in';
  const commerce = 'https://commerce.neuyi.in';
  if (window.neuyiAnalytics || ![homepage, commerce].includes(location.origin) || window.top !== window.self) return;

  const tag = '__NEUYI_MEASUREMENT_ID__';
  const choiceCookie = 'neuyi_analytics_choice';
  const courseIds = new Set(['acca', 'ca', 'ca-inter', 'ca-final', 'cma-india', 'cma-us', 'commerce', 'cs', 'ea']);
  const challengeCourses = new Set(['acca', 'cma-india', 'cma-us']);
  const actionNames = new Set(['practice_started', 'practice_completed', 'practice_opened', 'signup_opened', 'sample_answered', 'challenge_click', 'sign_up', 'mock_started', 'mock_submitted', 'checkout_started', 'purchase']);
  const sentPurchases = new Set();
  const paperPlans = new Set(['paper-30-20261017-v2','paper-90-20261017-v2','paper-finance-90-20261017',
    'study-30','paper-30','paper-30-20261017','paper-90-20261017']);
  const sitePages = new Set(['/', '/about/', '/commerce/', '/learn/', '/acca-challenge/', '/cma-challenge/',
    '/cma-foundation-mock-test/', '/cma-inter-mock-test/', '/cma-final-mock-test/', '/cma-us-challenge/', "/cma-inter-paper-8-cost-accounting/", "/cma-inter-paper-6-financial-accounting/", "/cma-inter-group-1/", "/acca-pm-mock-exam/", "/acca-fr-mock-exam/", "/cma-us-part-1-mock-test/", "/cma-us-part-2-mock-test/", "/cma-inter-paper-5-business-laws-ethics/", "/cma-inter-paper-7-taxation/", "/cma-inter-paper-9-operations-strategic-management/", "/cma-inter-paper-10-corporate-accounting-auditing/", "/cma-inter-paper-11-financial-management-data-analytics/", "/cma-inter-paper-12-management-accounting/", "/cma-foundation-paper-2-accounting/", "/cma-foundation-paper-3-maths-statistics/", "/cma-final-paper-16-strategic-cost-management/", "/acca-fm-mock-exam/", "/acca-aa-mock-exam/", "/cma-inter-group-2/", "/free-mcq-practice/", "/cma-inter-mcq/"]);
  const appPages = new Set(['/', '/login', '/signup', '/google-onboarding', '/plans', '/billing', '/acca-challenge',
    '/cma-challenge', '/cma-challenge/us', '/cma-challenge/study-plan', '/contact', '/about', '/terms', '/privacy',
    '/cookies', '/legal', '/refund-policy', '/delivery-policy']);
  const promptPages = new Set(['/', '/login', '/signup', '/plans', '/commerce/', '/learn/', '/acca-challenge/',
    '/cma-challenge/', '/cma-foundation-mock-test/', '/cma-inter-mock-test/', '/cma-final-mock-test/', '/cma-us-challenge/', "/cma-inter-paper-8-cost-accounting/", "/cma-inter-paper-6-financial-accounting/", "/cma-inter-group-1/", "/acca-pm-mock-exam/", "/acca-fr-mock-exam/", "/cma-us-part-1-mock-test/", "/cma-us-part-2-mock-test/", "/cma-inter-paper-5-business-laws-ethics/", "/cma-inter-paper-7-taxation/", "/cma-inter-paper-9-operations-strategic-management/", "/cma-inter-paper-10-corporate-accounting-auditing/", "/cma-inter-paper-11-financial-management-data-analytics/", "/cma-inter-paper-12-management-accounting/", "/cma-foundation-paper-2-accounting/", "/cma-foundation-paper-3-maths-statistics/", "/cma-final-paper-16-strategic-cost-management/", "/acca-fm-mock-exam/", "/acca-aa-mock-exam/", "/cma-inter-group-2/", "/free-mcq-practice/", "/cma-inter-mcq/"]);
  const channels = new Map([
    ['instagram', ['organic_social', 'paid_social']], ['facebook', ['paid_social']],
    ['youtube', ['organic_video']], ['whatsapp', ['messaging']], ['telegram', ['messaging']],
    ['linkedin', ['organic_social']], ['campus', ['partnership']], ['neuyi', ['qa']],
  ]);
  const campaigns = new Set(['dec26_acca_revision', 'dec26_cma_india_revision', 'cma_us_daily_mock', 'dec26_cma_us_revision', 'qa_ga4']);
  const creatives = /^(?:bio|d(?:0?[1-9]|[12][0-9]|30)(?:_(?:ml|en)(?:_india)?)?|pm_variance|cma_cost_sheet|challenge|partner|verification)$/;
  const advertisingDenied = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  let configured = false;
  let lastPage = '';
  let panel = null;

  function pagePath() {
    const path = location.pathname;
    if (location.origin === homepage)
      return sitePages.has(path) || /^\/learn\/[a-z0-9-]+\/$/.test(path) ? path : '';
    return appPages.has(path) ? path : '';
  }

  function cookieChoice() {
    const part = document.cookie.split('; ').find(value => value.startsWith(choiceCookie + '='));
    return part?.slice(choiceCookie.length + 1);
  }

  function knownCampaign() {
    const query = new URLSearchParams(location.search);
    const source = query.get('utm_source');
    const medium = query.get('utm_medium');
    const campaign = query.get('utm_campaign');
    const creative = query.get('utm_content');
    if (channels.get(source)?.includes(medium) && campaigns.has(campaign)) {
      return { campaign_source: source, campaign_medium: medium, campaign_name: campaign,
        ...(creatives.test(creative) ? { campaign_content: creative } : {}) };
    }
    let existing = query.get('src') || '';
    const next = query.get('next');
    if (!existing && next?.startsWith('/') && !next.startsWith('//')) {
      const destination = new URL(next, location.origin);
      if (destination.origin === location.origin) existing = destination.searchParams.get('src') || '';
    }
    const match = /^(ig|meta|yt|wa|tg|li|campus)_(acca|cma|cma_us|us)_(bio|d(?:0?[1-9]|[12][0-9]|30)(?:_(?:ml|en)(?:_india)?)?|pm_variance|cma_cost_sheet|challenge|partner)$/.exec(existing);
    if (match) {
      const names = { acca: 'dec26_acca_revision', cma: 'dec26_cma_india_revision', cma_us: 'cma_us_daily_mock', us: 'dec26_cma_us_revision' };
      const origins = { ig: ['instagram', 'organic_social'], meta: ['instagram', 'paid_social'],
        yt: ['youtube', 'organic_video'], wa: ['whatsapp', 'messaging'], tg: ['telegram', 'messaging'],
        li: ['linkedin', 'organic_social'], campus: ['campus', 'partnership'] };
      const [source, medium] = origins[match[1]];
      return { campaign_source: source, campaign_medium: medium, campaign_name: names[match[2]], campaign_content: match[3] };
    }
    if (existing === 'ig-pm-variance' || existing === 'ig-cma-costsheet') {
      const isAcca = existing === 'ig-pm-variance';
      return { campaign_source: 'instagram', campaign_medium: 'organic_social',
        campaign_name: isAcca ? 'dec26_acca_revision' : 'dec26_cma_india_revision',
        campaign_content: isAcca ? 'pm_variance' : 'cma_cost_sheet' };
    }
    return {};
  }

  function safeReferrer() {
    try {
      const from = new URL(document.referrer);
      return ['https:', 'http:'].includes(from.protocol) ? from.origin + '/' : '';
    } catch {
      return '';
    }
  }

  function pageFields(path) {
    return {
      page_location: location.origin + path,
      page_referrer: safeReferrer(),
      page_title: path === '/' ? (location.origin === homepage ? 'NEUYI home' : 'NEUYI Commerce home') : path,
      content_group: location.origin === homepage ? (path.startsWith('/learn/') ? 'Study guides' : 'NEUYI website') : 'NEUYI Commerce',
    };
  }

  function gtag() {
    window.dataLayer.push(arguments);
  }

  function enable(path) {
    if (configured) return;
    configured = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', { ...advertisingDenied, analytics_storage: 'denied' });
    gtag('consent', 'update', { ...advertisingDenied, analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', tag, {
      ...pageFields(path),
      ...knownCampaign(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'neuyi.in',
      cookie_flags: 'SameSite=Lax;Secure',
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(tag);
    document.head.append(script);
  }

  function isAllowed() {
    return /^G-[A-Z0-9]{7,14}$/.test(tag) && cookieChoice() === 'allow';
  }

  function pageView() {
    const path = pagePath();
    if (!path || !isAllowed()) {
      if (configured) window['ga-disable-' + tag] = true;
      return;
    }
    window['ga-disable-' + tag] = false;
    enable(path);
    if (lastPage === path) return;
    lastPage = path;
    const fields = pageFields(path);
    gtag('set', fields);
    gtag('event', 'page_view', { ...fields, ...knownCampaign(), send_to: tag });
  }

  function track(action, details = {}) {
    const path = pagePath();
    if (!path || !isAllowed() || !actionNames.has(action) || !courseIds.has(details.course)) return;
    if (action === 'challenge_click' && !challengeCourses.has(details.course)) return;
    pageView();
    const safe = { ...pageFields(path), ...knownCampaign(), course: details.course, send_to: tag };
    if (action === 'sign_up' && ['email', 'mobile', 'google'].includes(details.method)) safe.method = details.method;
    if (['mock_started', 'mock_submitted'].includes(action) && ['daily_challenge', 'practice', 'timed'].includes(details.mock_access))
      safe.mock_access = details.mock_access;
    if (['mock_started', 'mock_submitted', 'checkout_started', 'purchase'].includes(action) && typeof details.paper === 'string'
      && /^(?:acca-[a-z0-9-]+|(?:ca|ci|cf|ind|us|ea|cs)-[a-z0-9-]+|commerce-foundations)$/.test(details.paper)
      && details.paper.length <= 30) safe.paper = details.paper;
    if (action === 'purchase') {
      if (location.origin !== commerce || path !== '/billing' || !safe.paper
        || typeof details.transaction_id !== 'string'
        || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(details.transaction_id)
        || details.currency !== 'INR' || typeof details.value !== 'number'
        || !Number.isFinite(details.value) || details.value <= 0 || !paperPlans.has(details.plan)) return;
      const id = details.transaction_id;
      if (sentPurchases.has(id)) return;
      try { if (window.sessionStorage.getItem('neuyi_purchase:'+id)) return; } catch {}
      safe.transaction_id = id;
      safe.currency = 'INR';
      safe.value = details.value;
      safe.items = [{item_id:safe.paper,item_name:safe.paper,item_variant:details.plan,quantity:1,price:details.value}];
      sentPurchases.add(id);
      try { window.sessionStorage.setItem('neuyi_purchase:'+id,'sent'); } catch {}
    }
    gtag('event', action, safe);
  }

  function choose(value) {
    document.cookie = choiceCookie + '=' + value + '; Path=/; Domain=neuyi.in; Max-Age=15552000; SameSite=Lax; Secure';
    window['ga-disable-' + tag] = value !== 'allow';
    if (value === 'allow') {
      if (configured) gtag('consent', 'update', { ...advertisingDenied, analytics_storage: 'granted' });
      pageView();
    } else {
      lastPage = '';
      for (const item of document.cookie.split('; ')) {
        const name = item.split('=')[0];
        if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
        document.cookie = name + '=; Path=/; Domain=neuyi.in; Max-Age=0; SameSite=Lax; Secure';
        document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax; Secure';
      }
    }
    panel?.remove();
    panel = null;
  }

  function choiceButton(label, value) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => choose(value));
    return button;
  }

  function preferences() {
    if (panel || !pagePath()) return;
    panel = document.createElement('section');
    panel.className = 'neuyi-analytics-panel';
    panel.setAttribute('aria-labelledby', 'neuyi-analytics-title');
    const heading = document.createElement('h2');
    heading.id = 'neuyi-analytics-title';
    heading.textContent = 'Analytics preferences';
    const explanation = document.createElement('p');
    explanation.textContent = 'Allow optional Google Analytics to measure page visits and course activity. You can change this choice anytime.';
    const privacy = document.createElement('a');
    privacy.href = commerce + '/privacy#analytics';
    privacy.textContent = 'Privacy policy';
    const actions = document.createElement('div');
    actions.className = 'neuyi-analytics-actions';
    actions.append(choiceButton('Allow analytics', 'allow'), choiceButton('Continue without analytics', 'deny'));
    panel.append(heading, explanation, privacy, actions);
    document.body.append(panel);
  }

  function mount() {
    if (!pagePath() || !/^G-[A-Z0-9]{7,14}$/.test(tag)) return;
    if (!document.getElementById('neuyi-analytics-style')) {
      const style = document.createElement('link');
      style.id = 'neuyi-analytics-style';
      style.rel = 'stylesheet';
      style.href = homepage + '/neuyi-analytics.css';
      document.head.append(style);
    }
    const footer = document.querySelector('footer');
    let settings = document.getElementById('neuyi-analytics-settings');
    if (!settings) {
      settings = document.createElement('button');
      settings.type = 'button';
      settings.id = 'neuyi-analytics-settings';
      settings.textContent = 'Analytics preferences';
      settings.addEventListener('click', preferences);
      (footer || document.body).append(settings);
    }
    settings.classList.toggle('neuyi-analytics-shortcut', !footer && settings.parentElement === document.body);
    if (!cookieChoice() && promptPages.has(location.pathname) && !location.hash.startsWith('#practice')) preferences();
    pageView();
  }

  function visit() {
    if (pagePath()) {
      mount();
    } else {
      panel?.remove();
      panel = null;
      document.getElementById('neuyi-analytics-settings')?.remove();
      lastPage = '';
      if (configured) window['ga-disable-' + tag] = true;
    }
  }

  window.neuyiAnalytics = Object.freeze({ track, visit, preferences });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', visit, { once: true });
  else visit();
  window.addEventListener('pageshow', visit);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') visit();
  });
})();
