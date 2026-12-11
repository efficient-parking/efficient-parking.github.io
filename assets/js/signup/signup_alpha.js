const signupForm = document.getElementById('signupForm');
const signupPlate = document.getElementById('targa');
const signupEmail = document.getElementById('signupEmail');
const signupPassword = document.getElementById('password');
const signupCode = document.getElementById('signupCode');
const signupNotice = document.getElementById('signupNotice');
const signupSubmit = signupForm.querySelector('button[type="submit"]');
const requestCode = document.getElementById('requestCode');

function setSignupBusy(busy) {
  signupSubmit.disabled = busy;
  requestCode.disabled = busy;
}

function showSignupNotice(italian, english) {
  signupNotice.textContent = epText(italian, english);
  signupNotice.hidden = false;
}

signupForm.querySelector('.btn-show-pass').addEventListener('click', () => {
  signupPassword.type = signupPassword.type === 'password' ? 'text' : 'password';
});
setSignupBusy(false);

requestCode.addEventListener('click', async () => {
  if (!signupPlate.reportValidity() || !signupEmail.reportValidity()) return;
  signupNotice.hidden = true;
  setSignupBusy(true);
  try {
    const response = await epRequest('/registration-code', {
      method: 'POST',
      data: { plate: signupPlate.value.trim(), email: signupEmail.value.trim() }
    });
    if (response.status === 202) {
      showSignupNotice(
        'Se l’indirizzo è associato alla targa, riceverai il codice via email. Controlla anche lo spam. Puoi riprovare dopo due minuti.',
        'If the address is linked to the license plate, you will receive the code by email. Check your spam folder too. You can try again after two minutes.'
      );
    } else if (response.status === 400) {
      showSignupNotice('Controlla il formato della targa e dell’email.', 'Check the license plate and email format.');
    } else {
      throw new Error('registration_email_unavailable');
    }
  } catch {
    showSignupNotice(
      'Il servizio di invio email non è disponibile. Riprova più tardi.',
      'The email service is unavailable. Try again later.'
    );
  } finally {
    setSignupBusy(false);
  }
});

signupForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (signupSubmit.disabled) return;
  signupNotice.hidden = true;
  setSignupBusy(true);
  try {
    const response = await epRequest('/register', {
      method: 'POST',
      data: {
        plate: signupPlate.value.trim().toUpperCase(),
        code: signupCode.value.trim(),
        password: signupPassword.value
      }
    });
    if (response.status === 204) {
      signupForm.reset();
      signupForm.remove();
      signupNotice.textContent = epText(
        'Account creato. Ora puoi accedere.',
        'Account created. You can now log in.'
      );
    } else if (response.status === 403) {
      signupNotice.textContent = epText(
        'Il codice è scaduto, è già stato usato o non corrisponde alla targa. Verifica i dati o richiedi un nuovo codice via email.',
        'The code has expired, has already been used, or does not match the license plate. Check your details or request another code by email.'
      );
    } else if (response.status === 400) {
      signupNotice.textContent = epText(
        'Controlla la targa e il codice. Usa una password da 12 a 128 caratteri.',
        'Check the license plate and code. Use a password between 12 and 128 characters.'
      );
    } else {
      throw new Error('registration_failed');
    }
  } catch (error) {
    signupNotice.textContent = error.message === 'api_not_configured'
      ? epText('La registrazione non è ancora configurata.', 'Registration is not configured yet.')
      : epText('Il servizio di registrazione non è raggiungibile. Riprova.', 'The registration service is unavailable. Try again.');
  } finally {
    signupNotice.hidden = false;
    setSignupBusy(false);
  }
});
