const $ = selector => document.querySelector(selector);
const categories = {
  performance: 'Wydajność', accessibility: 'Dostępność',
  'best-practices': 'Dobre praktyki', seo: 'SEO'
};
const metrics = {
  FCP: 'first-contentful-paint', LCP: 'largest-contentful-paint',
  TBT: 'total-blocking-time', CLS: 'cumulative-layout-shift',
  SI: 'speed-index'
};
const reports = {};
let target, mode = 'mobile', key = '', pending;
function message(text, error = false) {
  $('#status').textContent = text;
  $('#status').classList.toggle('alert', error);
}
function render() {
  const report = reports[mode];
  $('#results').hidden = !report;
  $('#run').textContent = pending ? 'Anuluj test' : report ? 'Sprawdź ponownie' : 'Sprawdź stronę';
  $('#run').disabled = !target;
  for (const button of document.querySelectorAll('nav button')) {
    button.setAttribute('aria-pressed', String(mode === button.id));
    button.disabled = !!pending;
  }
  if (!report) {
    message('Wyślesz widoczny adres wraz z parametrami do Google. Używaj tylko publicznych linków.');
    return;
  }
  $('#scores').replaceChildren();
  for (const [id,label] of Object.entries(categories)) {
    const score = report.categories[id]?.score;
    const value = Number.isFinite(score) ? Math.round(score * 100) : null;
    const row = document.createElement('div'), ring = document.createElement('strong');
    ring.textContent = value ?? '–';
    ring.style.setProperty('--arc', (value ?? 0) + '%');
    ring.style.color = value === null ? '#85949e' : value >= 90 ? '#54e8ae' : value >= 50 ? '#ffc266' : '#ff8585';
    row.append(ring,label);
    $('#scores').append(row);
  }
  $('#metrics').replaceChildren();
  for (const [label,id] of Object.entries(metrics)) {
    const audit = report.audits?.[id];
    const row = document.createElement('div'), val = document.createElement('b');
    row.title = audit?.title || id;
    val.textContent = audit?.displayValue || '–';
    row.append(label,val);
    $('#metrics').append(row);
  }
  message('Lighthouse · pomiar laboratoryjny · ' + report.time);
}
for (const button of document.querySelectorAll('nav button')) {
  button.onclick = () => { mode = button.id; render(); };
}
$('form').onsubmit = async event => {
  event.preventDefault();
  const value = $('input').value.trim();
  if (value) await chrome.storage.local.set({key:value});
  else await chrome.storage.local.remove('key');
  key = value;
  $('#saved').textContent = key ? 'Zapisano lokalnie. Puste pole usuwa klucz.' : 'Usunięto klucz.';
};
$('#run').onclick = async () => {
  if (pending) return pending.abort();
  const api = new URL('https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed');
  api.search = new URLSearchParams({url:target, strategy:mode, locale:'pl'});
  for (const id of Object.keys(categories)) api.searchParams.append('category',id.replace('-', '_').toUpperCase());
  if (key) api.searchParams.set('key',key);
  pending = new AbortController();
  const timeout = setTimeout(() => pending.abort('timeout'),120000);
  delete reports[mode];
  $('details').open = false;
  render();
  message('Trwa analiza Google. Pozostaw okienko otwarte do końca testu.');
  let problem;
  try {
    const response = await fetch(api,{signal:pending.signal,credentials:'omit',cache:'no-store'});
    if (response.status === 429) problem = 'Limit Google został wyczerpany. Dodaj własny klucz API lub otwórz test w PageSpeed.';
    else if ([400,403,401].includes(response.status)) problem = 'Google odrzuciło zapytanie. Sprawdź adres, klucz i dostęp do PageSpeed Insights API.';
    else if (!response.ok) problem = 'Błąd Google (' + response.status + '). Spróbuj ponownie później.';
    else {
      const result = (await response.json()).lighthouseResult;
      if (result?.runtimeError?.code || !Number.isFinite(result?.categories?.performance?.score))
        problem = 'Google nie uzyskało wyniku. Sprawdź, czy strona jest dostępna bez logowania.';
      else reports[mode] = {categories:result.categories, audits:result.audits, time:new Date().toLocaleTimeString('pl-PL')};
    }
  } catch {
    problem = pending.signal.aborted ? pending.signal.reason === 'timeout' ? 'Przekroczono czas oczekiwania.' : 'Anulowano test.' : 'Nie udało się pobrać wyniku. Sprawdź połączenie z Google.';
  } finally {
    clearTimeout(timeout);
    pending = null;
    render();
    if (problem) message(problem,true);
  }
};
async function init() {
  key = (await chrome.storage.local.get('key')).key || '';
  $('input').value = key;
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  const url = new URL(tab.url);
  if (!['http:','https:'].includes(url.protocol) || url.username || url.password ||
      /(^|\.)(localhost|local|internal)$|^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[::1\])/i.test(url.hostname)) throw Error();
  url.hash = '';
  target = url.href;
  $('#url').textContent = target;
  $('#open').href = 'https://pagespeed.web.dev/analysis?' + new URLSearchParams({url:target});
  $('#open').hidden = false;
  render();
}
init().catch(() => {
  $('#url').textContent = 'Brak publicznego adresu';
  document.querySelectorAll('nav button').forEach(button => button.disabled = true);
  message('Otwórz publiczną stronę HTTP lub HTTPS i ponownie kliknij ikonę rozszerzenia.');
});
