import CryptoJS from 'crypto-js';

const SECRET_KEY = import.meta.env.VITE_FRONTEND_SECRET_KEY || 'default-frontend-secret-key-32-chars';

const keyHash = CryptoJS.SHA256(SECRET_KEY);
const key = CryptoJS.enc.Hex.parse(keyHash.toString());
const iv = CryptoJS.enc.Hex.parse('00000000000000000000000000000000');

export function encrypt(text: string): string {
  if (!text) return '';
  const encrypted = CryptoJS.AES.encrypt(text, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return encrypted.toString();
}

export function decrypt(ciphertext: string): string {
  if (!ciphertext) return '';
  try {
    const decrypted = CryptoJS.AES.decrypt(ciphertext, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Frontend decryption error:', error);
    return '';
  }
}
