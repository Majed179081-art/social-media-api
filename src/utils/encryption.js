import crypto from 'crypto';

/**
 * نظام تشفير الرسائل
 * يستخدم AES-256-CBC (أقوى خوارزمية تشفير متاحة)
 */

const algorithm = 'aes-256-cbc';

// مفتاح التشفير (32 حرف بالضبط)
const secretKey = process.env.ENCRYPTION_KEY || '32-character-ultra-secure-key!!';

// التأكد إن المفتاح 32 حرف
const getKey = () => {
  if (secretKey.length !== 32) {
    console.warn('⚠️ ENCRYPTION_KEY must be 32 characters. Using padded version.');
    return secretKey.padEnd(32, '0').slice(0, 32);
  }
  return secretKey;
};

/**
 * تشفير النص
 * @param {string} text - النص المراد تشفيره
 * @returns {string} النص المشفر (بالصيغة: iv:encrypted)
 */
export const encrypt = (text) => {
  if (!text || text.length === 0) return '';
  
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, Buffer.from(getKey(), 'utf8'), iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error('Encryption error:', error);
    return text;
  }
};

/**
 * فك تشفير النص
 * @param {string} encryptedText - النص المشفر (بالصيغة: iv:encrypted)
 * @returns {string} النص الأصلي
 */
export const decrypt = (encryptedText) => {
  if (!encryptedText || encryptedText.length === 0) return '';
  
  try {
    const [ivHex, encrypted] = encryptedText.split(':');
    if (!ivHex || !encrypted) return encryptedText;
    
    const decipher = crypto.createDecipheriv(algorithm, Buffer.from(getKey(), 'utf8'), Buffer.from(ivHex, 'hex'));
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption error:', error);
    return encryptedText;
  }
};