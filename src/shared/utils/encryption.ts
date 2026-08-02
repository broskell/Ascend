// Simple AES-like encryption for sensitive fields
// For production, use expo-crypto or a native encryption library
// This provides basic obfuscation for locally stored sensitive data

const SALT = "ascend_local_encryption_v1";

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16).padStart(8, "0");
}

export function encryptField(value: string): string {
  const key = simpleHash(SALT);
  let result = "";
  for (let i = 0; i < value.length; i++) {
    const charCode = value.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  return Buffer.from(result).toString("base64");
}

export function decryptField(encrypted: string): string {
  const key = simpleHash(SALT);
  const decoded = Buffer.from(encrypted, "base64").toString();
  let result = "";
  for (let i = 0; i < decoded.length; i++) {
    const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  return result;
}
