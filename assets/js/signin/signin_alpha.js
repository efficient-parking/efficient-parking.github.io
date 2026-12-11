const loginForm = document.getElementById('contactForm');
const loginPassword = document.getElementById('password');
const loginNotice = document.getElementById('loginNotice');
const loginSubmit = loginForm.querySelector('button[type="submit"]');

loginForm.querySelector('.btn-show-pass').addEventListener('click', () => {
  loginPassword.type = loginPassword.type === 'password' ? 'text' : 'password';
});
loginSubmit.disabled = false;

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (loginSubmit.disabled) return;
  loginNotice.hidden = true;
  loginNotice.textContent = '';
  loginSubmit.disabled = true;
  try {
    const response = await epRequest('/login', {
      method: 'POST',
      data: {
        plate: document.getElementById('targa').value.trim().toUpperCase(),
        password: loginPassword.value
      }
    });
    if (response.status === 401 || response.status === 400) {
      loginNotice.textContent = epText(
        'Accesso non riuscito. Verifica le credenziali o riprova tra qualche minuto.',
        'Login failed. Check your credentials or try again in a few minutes.'
      );
      return;
    }
    if (!response.ok) throw new Error('login_failed');
    const { token } = await response.json();
    sessionStorage.setItem(EP_LOGIN_HANDOFF, token);
    loginPassword.value = '';
    window.location.replace('account.html');
  } catch (error) {
    loginNotice.textContent = error.message === 'api_not_configured'
      ? epText('Il servizio di accesso non è ancora configurato.', 'Login is not configured yet.')
      : epText('Il servizio di accesso non è raggiungibile. Riprova.', 'The login service is unavailable. Try again.');
  } finally {
    loginNotice.hidden = !loginNotice.textContent;
    loginSubmit.disabled = false;
  }
});
