# 0017 — El login es con passkey o código por correo, sin contraseña en la UI

- **Status:** accepted
- **Date:** 2026-12-27
- **Scope:** auth, frontend, infrastructure

## Context

El login con email + contraseña (ADR 0006) obliga a escribir la contraseña en cada dispositivo. Readflow sigue teniendo un único usuario, creado a mano y sin registro, y todos los datos cuelgan de su `sub`. La URL de la app ya sale de la configuración (ADR 0016), así que se conoce el dominio antes de desplegar el frontend.

## Decision

Se entra con una passkey nativa de Cognito o con un código de un solo uso enviado al correo, desde la UI propia y con el flujo `USER_AUTH`.

- User Pool en plan Essentials, con `WEB_AUTHN` y `EMAIL_OTP` como primer factor.
- El relying party de las passkeys es `<subdominio>.<dominio>`.
- El código sale por SES desde `login@<dominio>`. La sesión de autenticación dura 15 min, para dar tiempo a que llegue.
- El app client solo permite `USER_AUTH` y refresh; se quita SRP.
- Las passkeys se registran y se borran en Ajustes.
- Solo producción: `localhost` sale del CORS de la API y del bucket.

## Rejected alternatives

- **Sign in with Apple** — exige membresía de Apple Developer, vincular la cuenta para no cambiar el `sub` y una Lambda que bloquee otros Apple ID.
- **Google como proveedor** — es gratis, pero necesita la misma vinculación y el mismo bloqueo.
- **Enlace mágico** — Cognito no lo ofrece: son 3 Lambdas de custom auth. El código por correo cubre lo mismo.
- **Contraseña como respaldo en la UI** — el código por correo ya permite entrar sin passkey y registrar la primera.

## Consequences

- El usuario, su `sub` y sus datos no cambian.
- Cognito siempre acepta `PASSWORD` como primer factor. La UI no lo usa, pero la API de Cognito sí lo permite: la contraseña del usuario debe ser aleatoria y no guardarse ([runbook](../runbooks/crear-usuario-cognito.md)).
- El código depende de SES con production access. Si SES falla y no hay passkey, se entra solo reparando SES.
- `<prefijo>-auth` depende de `<prefijo>-mail`, y la identidad del dominio debe estar verificada.
- Cambiar el dominio o el subdominio invalida las passkeys: hay que registrarlas de nuevo.
- Cognito pide el correo antes que la passkey. El frontend lo recuerda en `localStorage`.
- `pnpm dev` muestra la UI, pero sin datos.
