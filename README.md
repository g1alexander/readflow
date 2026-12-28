# readflow

Biblioteca personal de EPUB, serverless en AWS. Subes un libro, se extraen sus metadatos y, cuando empiezas a leerlo llega a tu Kindle por correo.

![demo](docs/assets/image.png)

## Cómo se usa

1. Entra con tu passkey o con un código que llega a tu correo. La passkey se registra en **Ajustes**.
2. En **Ajustes**, pega tu dirección `@kindle.com`. Luego agrega en Amazon el remitente que muestra la página a tu lista de correos aprobados.
3. Sube un EPUB. La portada, el título y el autor aparecen solos.
4. Pasa el libro a lectura y se envía a tu Kindle. El estado se actualiza en vivo.

## Arquitectura

| Carpeta           | Qué es                                                              |
| ----------------- | ------------------------------------------------------------------- |
| `frontend/`       | Astro + Tailwind, en Amplify Hosting                                |
| `serverless/`     | Lambdas Python 3.13: `api`, `metadata`, `kindle`, `notify`          |
| `infrastructure/` | CDK v2 (TypeScript): un stack por dominio                           |
| `docs/`           | [ADRs](docs/adr/), [specs](docs/specs/), [runbooks](docs/runbooks/) |

## Requisitos

- Cuenta AWS y AWS CLI con un perfil configurado (`--profile <perfil>`).
- Un dominio propio, con hosted zone en Route 53 ([runbook](docs/runbooks/route53-hosted-zone-dominio-externo.md)).
- Un fork de este repo en GitHub.
- Node ≥ 22.12 y pnpm 11. Para tests de `serverless/`: Python 3.13 y uv.

## Configuración

```sh
cp infrastructure/.env.example infrastructure/.env
```

| Variable                      | Obligatoria | Default                   | Para qué                                                   |
| ----------------------------- | ----------- | ------------------------- | ---------------------------------------------------------- |
| `READFLOW_DOMAIN`             | sí          | —                         | App en `<subdominio>.<dominio>`, correos `kindle@<dominio>` y `login@<dominio>` |
| `READFLOW_GITHUB_REPO`        | sí (local)  | `GITHUB_REPOSITORY` en CI | `owner/repo` que construye Amplify                         |
| `READFLOW_SUBDOMAIN`          | no          | `readflow`                | Subdominio de la app                                       |
| `READFLOW_PREFIX`             | no          | `readflow`                | Nombre de stacks y recursos (`<prefijo>-*`)                |
| `READFLOW_REGION`             | no          | `us-east-1`               | Región                                                     |
| `READFLOW_GITHUB_TOKEN_PARAM` | no          | `/<prefijo>/github-token` | Parámetro SSM con el PAT de GitHub                         |

El bucket se llama `<prefijo>-bucket` y su nombre es único en todo S3: usa un prefijo propio (ej. `ana-readflow`). No cambies el prefijo después del primer deploy: los stacks se recrean y los datos quedan huérfanos ([ADR 0016](docs/adr/0016-configuracion-por-variables-de-entorno.md)).

## Despliegue

1. **Amplify GitHub App:** instálala en tu fork.
2. **PAT de GitHub:** crea uno classic con scope `admin:repo_hook` y guárdalo en SSM:
   ```sh
   aws ssm put-parameter --name /<prefijo>/github-token --type String --value <PAT> --region <región> --profile <perfil>
   ```
3. **Primer deploy (local):**
   ```sh
   cd infrastructure
   pnpm install
   pnpm exec cdk bootstrap --profile <perfil>
   pnpm exec cdk deploy --all --profile <perfil>
   ```
4. **SES y Kindle:** pide production access de SES y aprueba `kindle@<dominio>` en Amazon ([runbook](docs/runbooks/ses-production-access.md)).
5. **Usuario:** créalo en Cognito, porque no hay registro público ([runbook](docs/runbooks/crear-usuario-cognito.md)).
6. **Deploy continuo (opcional):** configura el rol OIDC, el secret `AWS_ROLE_ARN` y las GitHub Variables `READFLOW_*` ([runbook](docs/runbooks/github-actions-oidc.md)). Desde ahí, cada push a `main` que toque `serverless/`, `infrastructure/` o `.github/workflows/` corre los tests y despliega. El front lo construye Amplify con cada push.

La app queda en `https://<subdominio>.<dominio>`.

## Desarrollo local

La API y S3 solo aceptan el dominio de producción: en local la UI carga sin datos.

```sh
cd frontend && cp .env.example .env.local   # llenar con los outputs de CDK
pnpm install && pnpm dev

cd serverless && uv sync && uv run pytest -q
cd infrastructure && pnpm test
```
