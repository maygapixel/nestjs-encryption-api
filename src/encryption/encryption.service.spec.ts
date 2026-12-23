import { generateKeyPairSync } from 'crypto';
import { writeFileSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { EncryptionService } from './encryption.service';

describe('EncryptionService', () => {
  const service = new EncryptionService();
  let directory: string;
  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'nestjs-crypto-test-'));
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    process.env.RSA_PRIVATE_KEY_PATH = join(directory, 'private.pem');
    process.env.RSA_PUBLIC_KEY_PATH = join(directory, 'public.pem');
    writeFileSync(process.env.RSA_PRIVATE_KEY_PATH, privateKey);
    writeFileSync(process.env.RSA_PUBLIC_KEY_PATH, publicKey);
  });
  afterAll(() => { rmSync(directory, { recursive: true, force: true }); });
  it.each(['Hello World', '', 'สวัสดี', 'x'.repeat(2000)])('round-trips payload', (payload) => {
    const encrypted = service.encrypt(payload);
    expect(service.decrypt(encrypted.data1, encrypted.data2)).toBe(payload);
  });
  it('uses fresh randomness', () => {
    const a = service.encrypt('same'); const b = service.encrypt('same');
    expect(a.data1).not.toBe(b.data1);
    expect(a.data2).not.toBe(b.data2);
  });
  it('rejects tampered ciphertext', () => {
    const encrypted = service.encrypt('hello');
    const bytes = Buffer.from(encrypted.data2, 'base64'); bytes[bytes.length - 1] ^= 1;
    expect(() => service.decrypt(encrypted.data1, bytes.toString('base64'))).toThrow();
  });
});
