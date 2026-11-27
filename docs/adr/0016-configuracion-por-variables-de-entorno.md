# 0016 — La configuración de cada despliegue sale de variables `READFLOW_*`

- **Status:** accepted
- **Date:** 2026-11-26
- **Scope:** infrastructure, frontend, CI

## Context

El dominio, el prefijo `g1-readflow`, la región, el repo de GitHub y el parámetro SSM del PAT estaban fijos en `infrastructure/lib/config.ts` y `cdk.json`, y el remitente estaba escrito en la UI. Para que otra persona desplegara el proyecto tenía que editar código, y el repo público exponía los valores del dueño.

## Decision

`infrastructure/lib/config.ts` lee la config de variables de entorno. En local vienen de `infrastructure/.env` (gitignored, plantilla en `.env.example`) y en CI de GitHub Variables.

| Variable                      | Default                      |
| ----------------------------- | ---------------------------- |
| `READFLOW_DOMAIN`             | obligatoria                  |
| `READFLOW_GITHUB_REPO`        | `GITHUB_REPOSITORY` (CI)     |
| `READFLOW_SUBDOMAIN`          | `readflow`                   |
| `READFLOW_PREFIX`             | `readflow`                   |
| `READFLOW_REGION`             | `us-east-1`                  |
| `READFLOW_GITHUB_TOKEN_PARAM` | `/<prefijo>/github-token`    |

Un solo dominio sirve para la app (`<subdominio>.<dominio>`) y el remitente (`kindle@<dominio>`). El CORS se deriva de ahí, y el front recibe el remitente en `PUBLIC_SENDER_ADDRESS`. La regla de nombres de [0013](0013-nombres-de-recursos-g1-readflow.md) sigue igual con `<prefijo>` en lugar de `g1-readflow`.

## Rejected alternatives

- **Context de `cdk.json`** — quien hace fork commitea sus valores, y el repo upstream lleva los del dueño.
- **JSON local gitignored** — CI tendría que reconstruirlo desde secrets; son más piezas que leer variables.
- **Dominio opcional (URL de Amplify + identidad SES por email)** — el CORS del bucket se define antes de que exista la URL de Amplify. Además, SES y Kindle igual exigen un remitente verificado.

## Consequences

- Clonar, llenar `.env` y desplegar, sin tocar código.
- Si el prefijo cambia, los stacks se recrean, y la tabla, el bucket y el user pool (`RETAIN`) quedan huérfanos. Un despliegue existente debe fijar su prefijo actual.
- El bucket se llama `<prefijo>-bucket` y su nombre es global en S3: el prefijo debe ser único.
