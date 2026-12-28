# infrastructure

CDK v2 en TypeScript. La config sale de `READFLOW_*` en `.env` ([ADR 0016](../docs/adr/0016-configuracion-por-variables-de-entorno.md)); instalación y despliegue en el [README raíz](../README.md).

| Stack                     | Crea                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `<prefijo>-storage`       | Tabla DynamoDB `<prefijo>-table` + bucket S3 de EPUB `<prefijo>-bucket`                                              |
| `<prefijo>-mail`          | Identidad SES del dominio (DKIM) + registro DMARC                                                                    |
| `<prefijo>-auth`          | Cognito User Pool (passkey y código por correo) + app client                                                                               |
| `<prefijo>-realtime`      | AppSync Events: canal de avisos por usuario                                                                          |
| `<prefijo>-serverless`    | HTTP API + JWT authorizer de Cognito + Lambdas `api`, `metadata`, `kindle`, `notify` (código en `../serverless/src`) |
| `<prefijo>-frontend`      | Amplify Hosting, rama `main` en `<subdominio>.<dominio>` ([ADR 0012](../docs/adr/0012-dominio-custom-amplify-en-cdk.md)) |
| `<prefijo>-observability` | Dashboard CloudWatch ([ADR 0015](../docs/adr/0015-observabilidad-logs-json-dashboard.md))                          |

```sh
pnpm build   # type-check
pnpm test
pnpm synth
pnpm diff
```

Dependencias:
- `auth` depende de `mail`.
- `realtime` depende de `auth`.
- `serverless` depende de `storage`, `auth`, `mail` y `realtime`.
- `frontend` depende de `auth`, `serverless`, `realtime` y `mail`.
- `observability` depende de `serverless`.

Para destruir: primero `observability` y `frontend`, luego `serverless`, luego `realtime`. `storage` y `auth` tienen termination protection ([ADR 0014](../docs/adr/0014-datos-protegidos-contra-destroy.md)).

CORS del bucket y del HTTP API: solo `https://<subdominio>.<dominio>`. Si cambia el dominio o el subdominio, se despliegan `auth`, `frontend`, `storage` y `serverless`, y hay que registrar de nuevo las passkeys.

`HostedZone.fromLookup` guarda la hosted zone en `cdk.context.json` (gitignored, se regenera en el synth).
