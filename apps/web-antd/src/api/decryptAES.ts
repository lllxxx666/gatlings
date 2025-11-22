import CryptoJS from 'crypto-js';

const key = 'BNuiM8RnI9CPlX0k';
const decryptAES = (encryptedText: any) => {
  try {
    const keyBytes = CryptoJS.enc.Utf8.parse(key);
    const ivBytes = CryptoJS.enc.Utf8.parse(key);

    const decrypt = CryptoJS.AES.decrypt(encryptedText, keyBytes, {
      iv: ivBytes,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    let decryptedStr = decrypt.toString(CryptoJS.enc.Utf8);
    const decrypted = JSON.parse(decryptedStr);
    return decrypted;
  } catch (error) {
    console.warn('Decryption error:', encryptedText);
    return encryptedText;
  }
};

export default decryptAES;
