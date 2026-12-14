import type { OrtholockEnvelope, PinHashRecord, VaultPayload } from '../types/schema';

export const PBKDF2_ITERATIONS = 310_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const PIN_ITERATIONS = 120_000;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(length);
  const bytes = new Uint8Array(buffer);
  crypto.getRandomValues(bytes);
  return bytes;
}

export async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<CryptoKey> {
  const rawMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    rawMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptVaultWithPassphrase(
  payload: VaultPayload,
  passphrase: string,
  iterations: number = PBKDF2_ITERATIONS,
): Promise<{ serialized: string; key: CryptoKey; envelope: OrtholockEnvelope }> {
  if (!passphrase || passphrase.length < 4) {
    throw new Error('La phrase de passe ou le NIP doit contenir au moins 4 caractères.');
  }

  const salt = randomBytes(SALT_BYTES);
  const iv = randomBytes(IV_BYTES);
  const key = await deriveAesKey(passphrase, salt, iterations);

  const plaintextBytes = encoder.encode(JSON.stringify(payload));
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintextBytes,
  );

  const envelope: OrtholockEnvelope = {
    format: 'carnet-ortho-vault',
    envelopeVersion: 1,
    schemaVersion: 1,
    kdf: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS,
    cipher: 'AES-256-GCM',
    saltBase64: bytesToBase64(salt),
    ivBase64: bytesToBase64(iv),
    ciphertextBase64: bytesToBase64(new Uint8Array(encryptedBuffer)),
    savedAt: new Date().toISOString(),
  };

  return { serialized: JSON.stringify(envelope, null, 2), key, envelope };
}

function assertValidEnvelope(parsed: unknown): OrtholockEnvelope {
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Format de fichier .ortholock invalide.');
  }
  const obj = parsed as Record<string, unknown>;
  if (
    obj.format !== 'carnet-ortho-vault' ||
    obj.cipher !== 'AES-256-GCM' ||
    obj.kdf !== 'PBKDF2-SHA256' ||
    typeof obj.saltBase64 !== 'string' ||
    typeof obj.ivBase64 !== 'string' ||
    typeof obj.ciphertextBase64 !== 'string'
  ) {
    throw new Error('Ce fichier n’est pas un coffre Carnet Ortho (.ortholock) reconnu.');
  }
  return parsed as OrtholockEnvelope;
}

export async function decryptVaultWithPassphrase(
  rawJson: string,
  passphrase: string,
  iterationsOverride?: number,
): Promise<{ payload: VaultPayload; key: CryptoKey; envelope: OrtholockEnvelope }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Le fichier sélectionné ne contient pas un JSON .ortholock valide.');
  }

  const envelope = assertValidEnvelope(parsed);
  const salt = base64ToBytes(envelope.saltBase64);
  const iv = base64ToBytes(envelope.ivBase64);
  const ciphertext = base64ToBytes(envelope.ciphertextBase64);
  const iterations = iterationsOverride ?? envelope.iterations ?? PBKDF2_ITERATIONS;

  const key = await deriveAesKey(passphrase, salt, iterations);

  try {
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext,
    );
    const payload = JSON.parse(decoder.decode(decryptedBuffer)) as VaultPayload;
    if (!payload || payload.schemaVersion !== 1 || !Array.isArray(payload.eleves)) {
      throw new Error('Structure interne du coffre invalide.');
    }
    return { payload, key, envelope };
  } catch {
    throw new Error('Phrase de passe ou NIP incorrect, ou fichier .ortholock corrompu.');
  }
}

export async function hashPin(pin: string): Promise<PinHashRecord> {
  const salt = randomBytes(SALT_BYTES);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PIN_ITERATIONS },
    keyMaterial,
    256,
  );
  return {
    saltBase64: bytesToBase64(salt),
    hashBase64: bytesToBase64(new Uint8Array(bits)),
    iterations: PIN_ITERATIONS,
  };
}

export async function verifyPin(pin: string, record: PinHashRecord): Promise<boolean> {
  const salt = base64ToBytes(record.saltBase64);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: record.iterations },
    keyMaterial,
    256,
  );
  return bytesToBase64(new Uint8Array(bits)) === record.hashBase64;
}

export interface SealedRamBlob {
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  iterations: number;
  usesPin: boolean;
}

export async function createRamLockKey(
  secret: string,
  usesPin: boolean,
): Promise<{ key: CryptoKey; saltBase64: string; iterations: number; usesPin: boolean }> {
  const salt = randomBytes(SALT_BYTES);
  const iterations = usesPin ? PIN_ITERATIONS : PBKDF2_ITERATIONS;
  const key = await deriveAesKey(secret, salt, iterations);
  return { key, saltBase64: bytesToBase64(salt), iterations, usesPin };
}

export async function sealPayloadForLock(
  payload: VaultPayload,
  key: CryptoKey,
  saltBase64: string,
  iterations: number,
  usesPin: boolean,
): Promise<SealedRamBlob> {
  const iv = randomBytes(IV_BYTES);
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(JSON.stringify(payload)),
  );
  return {
    saltBase64,
    ivBase64: bytesToBase64(iv),
    ciphertextBase64: bytesToBase64(new Uint8Array(encrypted)),
    iterations,
    usesPin,
  };
}

export async function unsealLockedPayload(
  blob: SealedRamBlob,
  secret: string,
): Promise<{ payload: VaultPayload; key: CryptoKey }> {
  const salt = base64ToBytes(blob.saltBase64);
  const iv = base64ToBytes(blob.ivBase64);
  const ciphertext = base64ToBytes(blob.ciphertextBase64);
  const key = await deriveAesKey(secret, salt, blob.iterations);
  try {
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    const payload = JSON.parse(decoder.decode(decrypted)) as VaultPayload;
    return { payload, key };
  } catch {
    throw new Error(
      blob.usesPin
        ? 'NIP incorrect. Impossible de déverrouiller la session.'
        : 'Phrase de passe incorrecte. Impossible de déverrouiller la session.',
    );
  }
}

