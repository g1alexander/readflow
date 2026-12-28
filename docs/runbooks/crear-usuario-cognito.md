# Crear un usuario en Cognito

El User Pool no tiene registro público (`selfSignUpEnabled: false`): el usuario se crea por CLI. Se entra con passkey o con un código enviado al correo. Ver [ADR 0017](../adr/0017-login-passkey-y-codigo-por-correo.md).

La UI no usa contraseña, pero Cognito la acepta por API y el usuario tiene que quedar `CONFIRMED`. Por eso se fija una aleatoria que no se guarda.

Para recibir el código, SES necesita production access ([runbook](ses-production-access.md)) o que el correo sea un destinatario verificado.

## 1. Obtener el User Pool

```sh
POOL_ID=$(aws cloudformation describe-stacks --stack-name <prefijo>-auth --region us-east-1 --profile <perfil> \
  --query "Stacks[0].Outputs[?OutputKey=='UserPoolId'].OutputValue" --output text)
```

## 2. Crear el usuario

```sh
EMAIL=<email>
aws cognito-idp admin-create-user --user-pool-id "$POOL_ID" --region us-east-1 --profile <perfil> \
  --username "$EMAIL" \
  --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true \
  --message-action SUPPRESS
```

## 3. Fijar una contraseña aleatoria

```sh
aws cognito-idp admin-set-user-password --user-pool-id "$POOL_ID" --region us-east-1 --profile <perfil> \
  --username "$EMAIL" --password "$(openssl rand -base64 32)Aa1!" --permanent
```

Si el usuario ya existía con una contraseña conocida, este mismo comando la invalida. Ejecutarlo después de comprobar que se puede entrar con passkey o con código.

Esperado: `aws cognito-idp admin-get-user --user-pool-id "$POOL_ID" --region us-east-1 --profile <perfil> --username "$EMAIL" --query UserStatus` devuelve `"CONFIRMED"`.

## 4. Registrar la passkey

1. En la app, escribir el correo y usar **Enviarme un código**.
2. **Ajustes → Passkeys → Registrar passkey**.

No hace falta crear nada en DynamoDB. Los ajustes del usuario se guardan con el primer `PUT /settings`. Hasta que configure el email de Kindle, los envíos devuelven `409 kindle_email_missing`.

## Si falla

| Síntoma | Causa probable |
| --- | --- |
| `UsernameExistsException` | El usuario ya existe; saltar al paso 3 |
| `InvalidPasswordException` | La contraseña no cumple la política por defecto de Cognito: 8+ caracteres, con mayúscula, minúscula, número y símbolo |
| No llega el código | SES en sandbox, identidad del dominio sin verificar, `email_verified` distinto de `true`, o correo no registrado (la UI no lo distingue) |
| "Las passkeys solo funcionan en el dominio de Readflow" | La app se abrió desde otro dominio (`localhost` o `amplifyapp.com`) |
