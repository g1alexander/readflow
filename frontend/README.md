# frontend

Astro 7 (SSG) + Tailwind 4 + TypeScript.

```sh
pnpm install
pnpm dev      # localhost:8080
pnpm build    # ./dist
```

- Producción: `https://<subdominio>.<dominio>` ([ADR 0012](../docs/adr/0012-dominio-custom-amplify-en-cdk.md)).
- Auth: Cognito con passkey o código por correo, [ADR 0017](../docs/adr/0017-login-passkey-y-codigo-por-correo.md). Solo producción: en local la UI carga sin datos. Local: copiar `.env.example` a `.env.local` y llenarlo con los outputs de CDK (`PUBLIC_SENDER_ADDRESS` = output `SenderAddress` de `<prefijo>-mail`).
- Datos: HTTP API (`PUBLIC_API_URL`), [spec](../docs/specs/api.md).
- Avisos en tiempo real: AppSync Events (`PUBLIC_EVENTS_ENDPOINT`), sin polling, [spec](../docs/specs/realtime.md).
