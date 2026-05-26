import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const SECRET_KEY = process.env.BACKEND_SECRET_KEY || 'default-backend-secret-key-32-chars';
const key = crypto.createHash('sha256').update(SECRET_KEY).digest();
const iv = Buffer.alloc(16, 0);

export function encrypt(text: string): string {
  if (!text) return '';
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

export function decrypt(ciphertext: string): string {
  if (!ciphertext) return '';
  try {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Backend decryption error:', error);
    return '';
  }
}
