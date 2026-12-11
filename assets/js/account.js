const handoffToken = sessionStorage.getItem(EP_LOGIN_HANDOFF);
sessionStorage.removeItem(EP_LOGIN_HANDOFF);
if (handoffToken) history.replaceState({ parkingToken: handoffToken }, '');

let accountToken = history.state?.parkingToken;
let stay = null;
let logOutInProgress = false;
const accountNotice = document.getElementById('accountNotice');

function setValue(id, value) {
  document.getElementById(id).textContent = value;
}

function formatDate(seconds) {
  if (seconds === null) return '—';
  return new Intl.DateTimeFormat(epText('it-IT', 'en-GB'), {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Rome'
  }).format(new Date(seconds * 1000));
}

function updateTimer() {
  const elapsed = stay?.entry_at == null ? 0
    : Math.max(0, (stay.exit_at ?? Math.floor(Date.now() / 1000)) - stay.entry_at);
  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor(elapsed / 60) % 60;
  const seconds = elapsed % 60;
  setValue('h', String(hours).padStart(2, '0'));
  setValue('m', String(minutes).padStart(2, '0'));
  setValue('s', String(seconds).padStart(2, '0'));
  setValue('durata', stay?.entry_at == null ? '—' : `${hours} h ${minutes} min`);
}

function renderStay() {
  setValue('targa', stay?.plate ?? '—');
  setValue('parcheggio', stay ? stay.parking ??
    epText('Nessuna sosta registrata', 'No parking session recorded') : '—');
  setValue('entrata', formatDate(stay?.entry_at ?? null));
  setValue('uscita', formatDate(stay?.exit_at ?? null));
  updateTimer();
}

function clearSession() {
  accountToken = null;
  history.replaceState(null, '');
  stay = null;
  renderStay();
}

async function refreshAccount() {
  if (!accountToken || logOutInProgress) return;
  try {
    const response = await epRequest('/account', { token: accountToken });
    if (logOutInProgress) return;
    if (response.status === 401) {
      clearSession();
      window.location.replace('login.html');
      return;
    }
    if (!response.ok) throw new Error('account_failed');
    const account = await response.json();
    if (logOutInProgress) return;
    stay = account;
    renderStay();
    accountNotice.hidden = true;
  } catch {
    if (logOutInProgress) return;
    stay = null;
    renderStay();
    accountNotice.textContent = epText(
      'I dati della sosta non sono disponibili. Sto riprovando.',
      'Parking details are unavailable. Retrying.'
    );
    accountNotice.hidden = false;
  } finally {
    if (accountToken && !logOutInProgress) window.setTimeout(refreshAccount, 5000);
  }
}

async function leaveAccount(event) {
  event.preventDefault();
  if (logOutInProgress) return;
  const destination = event.currentTarget.href;
  logOutInProgress = true;
  const token = accountToken;
  clearSession();
  try {
    if (token) await epRequest('/logout', { method: 'POST', token });
  } catch {
    // The local session has already been removed.
  } finally {
    window.location.replace(destination);
  }
}

if (accountToken) {
  document.querySelectorAll('[data-leave-account]').forEach((link) => {
    link.addEventListener('click', leaveAccount);
  });
  document.addEventListener('epLanguageChanged', renderStay);
  window.addEventListener('hashchange', () => {
    if (accountToken) history.replaceState({ parkingToken: accountToken }, '');
  });
  window.addEventListener('pagehide', () => {
    stay = null;
    renderStay();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
  });
  window.setInterval(updateTimer, 1000);
  refreshAccount();
} else {
  window.location.replace('login.html');
}
