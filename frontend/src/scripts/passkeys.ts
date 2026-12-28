import {
  associateWebAuthnCredential,
  deleteWebAuthnCredential,
  listWebAuthnCredentials,
  type AuthWebAuthnCredential,
} from 'aws-amplify/auth';
import './auth';
import { $, btn, toast } from './ui';

const ERRORS: Record<string, string> = {
  PasskeyRegistrationCanceled: 'Registro cancelado',
  PasskeyAlreadyExists: 'Ya tienes una passkey en este dispositivo o gestor',
  PasskeyNotSupported: 'Este navegador no admite passkeys',
  RelyingPartyMismatch: 'Las passkeys solo se registran en el dominio de Readflow',
};

const fmtCreated = (date: Date) => date.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });

async function fetchPasskeys(): Promise<AuthWebAuthnCredential[]> {
  const credentials: AuthWebAuthnCredential[] = [];
  let nextToken: string | undefined;
  do {
    const page = await listWebAuthnCredentials({ nextToken });
    credentials.push(...page.credentials);
    nextToken = page.nextToken;
  } while (nextToken);
  return credentials;
}

export async function initPasskeys() {
  const status = $('#passkeys-status');
  const list = $('#passkeys-list');
  const add = $<HTMLButtonElement>('#passkeys-add');

  const row = ({ credentialId, friendlyCredentialName, createdAt }: AuthWebAuthnCredential) => {
    const name = friendlyCredentialName || 'Passkey';
    const li = document.createElement('li');
    li.className = 'flex items-center justify-between gap-3 py-2.5';

    const info = document.createElement('div');
    info.className = 'min-w-0';
    const title = document.createElement('p');
    title.className = 'text-sm font-semibold truncate';
    title.textContent = name;
    info.append(title);
    if (createdAt) {
      const created = document.createElement('p');
      created.className = 'text-[13px] text-muted';
      created.textContent = `Registrada el ${fmtCreated(createdAt)}`;
      info.append(created);
    }

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = btn('ghost');
    remove.textContent = 'Borrar';
    remove.setAttribute('aria-label', `Borrar ${name}`);
    remove.addEventListener('click', async () => {
      if (!credentialId || !window.confirm(`¿Borrar la passkey "${name}"? Ya no podrás entrar con ella.`)) return;
      remove.disabled = true;
      try {
        await deleteWebAuthnCredential({ credentialId });
        toast('Passkey borrada', 'check');
        await refresh();
      } catch (err) {
        console.error(err);
        toast('No se pudo borrar la passkey');
        remove.disabled = false;
      }
    });

    li.append(info, remove);
    return li;
  };

  const refresh = async () => {
    try {
      const passkeys = await fetchPasskeys();
      list.replaceChildren(...passkeys.map(row));
      list.hidden = passkeys.length === 0;
      status.textContent = 'Aún no tienes ninguna passkey.';
      status.hidden = passkeys.length > 0;
    } catch (err) {
      console.error(err);
      list.hidden = true;
      status.textContent = 'No se pudieron cargar tus passkeys.';
      status.hidden = false;
    }
  };

  add.addEventListener('click', async () => {
    add.disabled = true;
    try {
      await associateWebAuthnCredential();
      toast('Passkey registrada', 'check');
      await refresh();
    } catch (err) {
      console.error(err);
      toast(ERRORS[err instanceof Error ? err.name : ''] ?? 'No se pudo registrar la passkey');
    } finally {
      add.disabled = false;
    }
  });

  await refresh();
  add.disabled = !('PublicKeyCredential' in window);
}
