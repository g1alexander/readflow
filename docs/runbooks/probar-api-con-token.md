# Probar la API con un access token

Valida la cadena token → authorizer → Lambda → DynamoDB (ALE-14) y la subida del EPUB a S3 (ALE-15). Requiere `<prefijo>-storage` y `<prefijo>-serverless` desplegados y un usuario en el User Pool.

## 1. URL de la API

```sh
API_URL=$(aws cloudformation describe-stacks --stack-name <prefijo>-serverless --region us-east-1 --profile <perfil> \
  --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text)
```

## 2. Access token

1. Iniciar sesión en `https://<subdominio>.<dominio>`.
2. DevTools → **Application → Local Storage** (o **Session Storage** si no se marcó "recordarme") → el origen del front.
3. Copiar el valor de la key `CognitoIdentityServiceProvider.<clientId>.<usuario>.accessToken` (no la de `idToken`).

```sh
TOKEN='<access token>'
```

El token expira en 1 h; si da `401`, recargar el front y copiarlo de nuevo. No pegarlo en issues, commits ni chats.

## 3. Llamadas

```sh
curl -i "${API_URL}/books"
```

Esperado: `401 {"message":"Unauthorized"}` (lo responde API Gateway; la Lambda no se invoca).

```sh
curl -i -H "Authorization: Bearer $TOKEN" "${API_URL}/books"
```

Esperado: `200 {"books": [], "nextCursor": null}` sin libros cargados.

## 4. Subir un EPUB

```sh
EPUB=./libro.epub
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d "{\"fileName\":\"$(basename "$EPUB")\",\"size\":$(wc -c < "$EPUB" | tr -d ' ')}" \
  "${API_URL}/uploads" | tee /tmp/upload.json
```

Esperado: `201` con `book` (`status=toread`, `ingest=pending`) y `upload.url`.

```sh
curl -i -X PUT -H 'content-type: application/epub+zip' --data-binary @"$EPUB" \
  "$(jq -r .upload.url /tmp/upload.json)"
```

Esperado: `200`. Comprobar el objeto:

```sh
aws s3 ls "s3://<prefijo>-bucket/$(jq -r .book.epubKey /tmp/upload.json)" --profile <perfil>
```

`GET /books` ya devuelve el libro con `ingest=pending`; pasa a `ready` (o `failed`) cuando la Lambda de metadata procesa el EPUB.

## Si falla

| Síntoma | Causa probable |
| --- | --- |
| `401` con token | Se usó el ID token, o expiró |
| `500 {"error":{"code":"internal",...}}` | Ver logs: CloudWatch → log group de la Lambda `<prefijo>-api` |
| `400 invalid_request` en `/uploads` | `fileName` sin `.epub`, `size` no entero o mayor a 100 MB |
| `403 SignatureDoesNotMatch` en el PUT | Falta `content-type: application/epub+zip` o es otro |
| `403 AccessDenied` / `Request has expired` en el PUT | La URL venció (15 min); pedir otra con `POST /uploads` |
| `429` | Throttling del stage (10 rps / burst 20) |
| CORS en el navegador | Solo se acepta `https://<subdominio>.<dominio>` (`corsOrigins` en `infrastructure/lib/config.ts`); si cambió, desplegar `<prefijo>-serverless` (API) y `<prefijo>-storage` (PUT del EPUB a S3) |
