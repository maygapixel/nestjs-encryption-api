# NestJS Encryption API

Coding assignment: HTTP server with two endpoints, request validation, Swagger and Jest tests.

## Requirements
- Node.js 20+ and npm
- OpenSSL for generating a local RSA key pair

## Setup
```bash
npm install
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
cp .env.example .env
```

Set environment variables before starting (the project does not automatically load `.env`):
```bash
export RSA_PRIVATE_KEY_PATH=./private.pem
export RSA_PUBLIC_KEY_PATH=./public.pem
npm run start:dev
```

On Windows PowerShell:
```powershell
$env:RSA_PRIVATE_KEY_PATH='./private.pem'
$env:RSA_PUBLIC_KEY_PATH='./public.pem'
npm run start:dev
```

Visit http://localhost:3000/api-docs to use Swagger UI.

## Endpoints

`POST /get-encrypt-data`
```json
{"payload":"Hello World"}
```
Returns `{ "successful": true, "error_code": "", "data": { "data1": "<base64>", "data2": "<base64>" } }`.

`POST /get-decrypt-data`
```json
{"data1":"<base64 from encrypt>","data2":"<base64 from encrypt>"}
```
Returns `{ "successful": true, "error_code": "", "data": { "payload": "Hello World" } }`.

Input validation: `payload` must be a string (empty string is allowed), max 2000 characters; `data1` and `data2` must be nonempty strings. Invalid DTOs receive NestJS HTTP 400; invalid encrypted data returns `{ "successful": false, "error_code": "DECRYPTION_FAILED", "data": null }`.

## Tests
```bash
npm test
npm run build
```

## Crypto format
- AES-256-GCM with a random 32-byte key and 12-byte IV per request.
- `data2` = Base64(IV || GCM tag || ciphertext).
- `data1` = Base64(RSA PKCS#1 v1.5 private-key transform of AES key), reversed with the RSA public key.
- RSA keys must be PEM encoded. The example generates keys locally; PEM files are gitignored.

**Security warning:** The assignment explicitly asks for private-key encryption and public-key decryption. Anyone with the public key can recover the AES key, so this DOES NOT provide confidentiality. This code follows the exercise specification, not production key wrapping. For production use, encrypt/wrap the AES key with the RSA public key using RSA-OAEP and decrypt with the private key. Do not publish actual private keys. Also, PKCS#1 v1.5 private-key operations are not digital signatures; use a proper signature API for authenticity.

## Notes
- Input validation failures use NestJS's standard 400 response rather than the assignment's success envelope; the prompt does not specify an error HTTP status convention.
- No repository is published automatically. Upload this project to your own accessible GitHub repository after reviewing it.
