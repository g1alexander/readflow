import { confirmSignIn, signIn } from 'aws-amplify/auth';
import { setRemember } from './auth';
import { $, toast } from './ui';

const EMAIL_KEY = 'readflow:email';

const ERRORS: Record<string, string> = {
  NotAuthorizedException: 'No se pudo iniciar sesión, intenta de nuevo',
  UserNotFoundException: 'No se pudo iniciar sesión, intenta de nuevo',
  TooManyRequestsException: 'Demasiados intentos, espera un momento',
  LimitExceededException: 'Demasiados intentos, espera un momento',
  TooManyFailedAttemptsException: 'Demasiados intentos, espera un momento',
  CodeMismatchException: 'Código incorrecto',
  ExpiredCodeException: 'El código venció, pide otro',
  PasskeyAuthenticationCanceled: 'Cancelaste la passkey o no hay ninguna en este dispositivo',
  PasskeyNotSupported: 'Este navegador no admite passkeys, pide un código',
  RelyingPartyMismatch: 'Las passkeys solo funcionan en el dominio de Readflow',
};

export function initLogin() {
  const form = $<HTMLFormElement>('#login-form');
  const email = $<HTMLInputElement>('#email');
  const codeField = $('#code-field');
  const code = $<HTMLInputElement>('#code');
  const rememberField = $('#remember-field');
  const remember = $<HTMLInputElement>('#remember');
  const submit = $<HTMLButtonElement>('#login-submit');
  const alt = $<HTMLButtonElement>('#login-alt');
  const supportsPasskeys = 'PublicKeyCredential' in window;

  let awaitingCode = false;
  const setAwaitingCode = (awaiting: boolean) => {
    awaitingCode = awaiting;
    codeField.hidden = !awaiting;
    code.disabled = !awaiting;
    code.value = '';
    email.readOnly = awaiting;
    rememberField.hidden = awaiting;
    if (awaiting) submit.textContent = 'Entrar';
    else submit.textContent = supportsPasskeys ? 'Entrar con passkey' : 'Enviarme un código';
    alt.textContent = awaiting ? 'Volver' : 'Enviarme un código';
    alt.hidden = !awaiting && !supportsPasskeys;
    if (awaiting) code.focus();
  };

  const username = () => email.value.trim();

  const finish = () => {
    localStorage.setItem(EMAIL_KEY, username());
    window.location.replace('/tablero');
  };

  const sendCode = async () => {
    const { nextStep } = await signIn({
      username: username(),
      options: { authFlowType: 'USER_AUTH', preferredChallenge: 'EMAIL_OTP' },
    });
    if (nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_EMAIL_CODE') setAwaitingCode(true);
    else toast('No se pudo enviar el código');
  };

  const enterWithPasskey = async () => {
    const { isSignedIn, nextStep } = await signIn({
      username: username(),
      options: { authFlowType: 'USER_AUTH', preferredChallenge: 'WEB_AUTHN' },
    });
    if (isSignedIn) return finish();
    if (nextStep.signInStep === 'CONTINUE_SIGN_IN_WITH_FIRST_FACTOR_SELECTION') {
      toast('No hay passkey disponible, te enviamos un código');
      return sendCode();
    }
    toast('No se pudo entrar con la passkey, pide un código');
  };

  const enterWithCode = async () => {
    const { isSignedIn } = await confirmSignIn({ challengeResponse: code.value.trim() });
    if (isSignedIn) return finish();
    toast(ERRORS.CodeMismatchException);
  };

  const run = async (action: () => Promise<void>) => {
    if (!form.checkValidity()) {
      const emailOk = email.checkValidity();
      (emailOk ? code : email).focus();
      toast(emailOk ? 'Escribe el código que te llegó' : 'Escribe tu correo');
      return;
    }
    submit.disabled = true;
    alt.disabled = true;
    try {
      if (!awaitingCode) setRemember(remember.checked);
      await action();
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (awaitingCode && name !== 'CodeMismatchException') setAwaitingCode(false);
      toast(ERRORS[name] ?? 'No se pudo iniciar sesión, intenta de nuevo');
    } finally {
      submit.disabled = false;
      alt.disabled = false;
    }
  };

  email.value = localStorage.getItem(EMAIL_KEY) ?? '';
  setAwaitingCode(false);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (awaitingCode) run(enterWithCode);
    else run(supportsPasskeys ? enterWithPasskey : sendCode);
  });

  alt.addEventListener('click', () => {
    if (awaitingCode) setAwaitingCode(false);
    else run(sendCode);
  });
}
