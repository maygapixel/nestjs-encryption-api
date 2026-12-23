import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes, privateEncrypt, publicDecrypt, constants } from 'crypto';
import { readFileSync } from 'fs';

@Injectable()
export class EncryptionService {
  private loadKey(kind: 'PRIVATE' | 'PUBLIC'): string {
    const path = process.env[`RSA_${kind}_KEY_PATH`];
    if (!path) throw new InternalServerErrorException(`RSA_${kind}_KEY_PATH is not configured`);
    try { return readFileSync(path, 'utf8'); }
    catch { throw new InternalServerErrorException(`Cannot load ${kind.toLowerCase()} key`); }
  }

  encrypt(payload: string): { data1: string; data2: string } {
    // Assignment-specific privateEncrypt/publicDecrypt is NOT confidential key wrapping.
    const key = randomBytes(32);
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    // data2 format: IV(12 bytes) || authentication tag(16 bytes) || ciphertext
    const data2 = Buffer.concat([iv, tag, encrypted]).toString('base64');
    const data1 = privateEncrypt({ key: this.loadKey('PRIVATE'), padding: constants.RSA_PKCS1_PADDING }, key).toString('base64');
    return { data1, data2 };
  }

  decrypt(data1: string, data2: string): string {
    const key = publicDecrypt({ key: this.loadKey('PUBLIC'), padding: constants.RSA_PKCS1_PADDING }, Buffer.from(data1, 'base64'));
    if (key.length !== 32) throw new Error('Invalid AES key');
    const envelope = Buffer.from(data2, 'base64');
    if (envelope.length < 28) throw new Error('Invalid encrypted data');
    const iv = envelope.subarray(0, 12);
    const tag = envelope.subarray(12, 28);
    const ciphertext = envelope.subarray(28);
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
  }
}
