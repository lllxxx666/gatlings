import CryptoJS from 'crypto-js'


// AES 加密配置接口
export interface AESConfig {
  key: string
  iv: string
  mode: typeof CryptoJS.mode.CBC | typeof CryptoJS.mode.CTR | typeof CryptoJS.mode.ECB
  padding: typeof CryptoJS.pad.Pkcs7 | typeof CryptoJS.pad.AnsiX923 | typeof CryptoJS.pad.Iso97971 | typeof CryptoJS.pad.NoPadding | typeof CryptoJS.pad.ZeroPadding
  encoding: 'Base64' | 'Hex' | 'Utf8'
}

// 默认 AES 配置
const DEFAULT_AES_CONFIG: AESConfig = {
  key: import.meta.env.VITE_AES_KEY || 'FvX97qRnMe5LlDx0',
  iv: import.meta.env.VITE_AES_IV || 'FvX97qRnMe5LlDx0',
  mode: CryptoJS.mode.CBC,
  padding: CryptoJS.pad.Pkcs7,
  encoding: 'Base64'
}

/**
 * AES 加密工具类
 */
export class AESCrypto {
  private config: AESConfig

  constructor(config?: Partial<AESConfig>) {
    this.config = { ...DEFAULT_AES_CONFIG, ...config }
    this.validateConfig()
  }

  /**
   * 验证配置
   */
  private validateConfig(): void {
    const { key, iv } = this.config

    if (!key) {
      throw new Error('AES key is required')
    }

    if (!iv) {
      throw new Error('AES IV is required for CBC mode')
    }

    // 确保 key 的长度符合要求
    if (key.length !== 16 && key.length !== 24 && key.length !== 32) {
      console.warn('AES key length should be 16, 24, or 32 bytes')
    }

    // 检查 IV 长度
    if (iv.length !== 16) {
      throw new Error(`AES IV must be 16 bytes, got ${iv.length}`)
    }
  }

  /**
   * 加密数据
   * @param data 要加密的数据
   * @returns 加密后的字符串
   */
  encrypt(data: any): string {
    try {
      const dataStr = typeof data === 'string' ? data : JSON.stringify(data)

      const key = CryptoJS.enc.Utf8.parse(this.config.key)
      const iv = CryptoJS.enc.Utf8.parse(this.config.iv)

      const encrypted = CryptoJS.AES.encrypt(dataStr, key, {
        iv: iv,
        mode: this.config.mode,
        padding: this.config.padding
      })

      return encrypted.toString()
    } catch (error) {
      console.error('AES encryption failed:', error)
      throw new Error('Encryption failed')
    }
  }

  /**
   * 解密数据
   * @param encryptedData 加密的数据
   * @returns 解密后的原始数据
   */
  decrypt<T = any>(encryptedData: string): T {
    try {
      const key = CryptoJS.enc.Utf8.parse(this.config.key)
      const iv = CryptoJS.enc.Utf8.parse(this.config.iv)

      const decrypted = CryptoJS.AES.decrypt(encryptedData, key, {
        iv: iv,
        mode: this.config.mode,
        padding: this.config.padding
      })

      const decryptedStr = decrypted.toString(CryptoJS.enc.Utf8)

      if (!decryptedStr) {
        throw new Error('Decryption resulted in empty string')
      }

      // 尝试解析为 JSON，如果不是 JSON 则返回字符串
      try {
        return JSON.parse(decryptedStr) as T
      } catch {
        return decryptedStr as T
      }
    } catch (error) {
      console.error('AES decryption failed:', error)
      throw new Error('Decryption failed: ' + (error instanceof Error ? error.message : 'Unknown error'))
    }
  }

  /**
   * 加密对象（自动转换为 JSON）
   * @param obj 要加密的对象
   * @returns 加密后的字符串
   */
  encryptObject<T extends Record<string, any>>(obj: T): string {
    return this.encrypt(JSON.stringify(obj))
  }

  /**
   * 解密为对象
   * @param encryptedData 加密的数据
   * @returns 解密后的对象
   */
  decryptObject<T extends Record<string, any>>(encryptedData: string): T {
    const decrypted = this.decrypt<string>(encryptedData)
    return JSON.parse(decrypted) as T
  }

  /**
   * 生成随机密钥
   * @param length 密钥长度（16, 24, 32）
   * @returns 随机密钥
   */
  static generateRandomKey(length: 16 | 24 | 32 = 32): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length))
    }
    return result
  }

  /**
   * 生成随机 IV
   * @returns 随机 IV（16字节）
   */
  static generateRandomIV(): string {
    return this.generateRandomKey(16)
  }

  /**
   * 检查加密配置是否有效
   */
  checkConfig(): { isValid: boolean; message: string; config: { keyLength: number; ivLength: number; mode: string; padding: string } } {
    try {
      this.validateConfig()

      // 测试加密解密
      const testData = { test: 'AES-CBC-PKCS7', timestamp: Date.now() }
      const encrypted = this.encrypt(testData)
      const decrypted = this.decrypt(encrypted)

      const isValid = JSON.stringify(decrypted) === JSON.stringify(testData)

      return {
        isValid,
        message: isValid ? 'AES-CBC-PKCS7 configuration is valid' : 'Encryption/decryption test failed',
        config: {
          keyLength: this.config.key.length,
          ivLength: this.config.iv.length,
          mode: 'CBC',
          padding: 'PKCS7'
        }
      }
    } catch (error) {
      return {
        isValid: false,
        message: `Configuration error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        config: {
          keyLength: this.config.key.length,
          ivLength: this.config.iv.length,
          mode: 'CBC',
          padding: 'PKCS7'
        }
      }
    }
  }

   /**
   * 获取当前配置信息
   */
  getConfigInfo(): { key: string; iv: string; mode: string; padding: string } {
    return {
      key: this.config.key,
      iv: this.config.iv,
      mode: 'CBC',
      padding: 'PKCS7'
    }
  }
}

// 创建默认实例
export const defaultCrypto = new AESCrypto()

// 环境特定的加密实例
export const envCrypto = new AESCrypto({
  key: import.meta.env.VITE_AES_KEY,
  iv: import.meta.env.VITE_AES_IV
})

/**
 * 请求数据加密
 * @param data 要加密的数据
 * @param config 加密配置
 * @returns 加密后的数据
 */
export const encryptRequestData = (data: any, config?: Partial<AESConfig>): string => {
  const crypto = config ? new AESCrypto(config) : envCrypto
  return crypto.encrypt(data)
}

/**
 * 响应数据解密
 * @param encryptedData 加密的数据
 * @param config 加密配置
 * @returns 解密后的数据
 */
export const decryptResponseData = <T = any>(encryptedData: string, config?: Partial<AESConfig>): T => {
  const crypto = config ? new AESCrypto(config) : envCrypto
  return crypto.decrypt<T>(encryptedData)
}

/**
 * 工具函数：检查字符串是否为 Base64 格式
 */
export const isBase64 = (str: string): boolean => {
  try {
    return btoa(atob(str)) === str
  } catch (err) {
    return false
  }
}

/**
 * 工具函数：格式化显示加密配置（隐藏敏感信息）
 */
export const getMaskedConfig = (): { key: string; iv: string; mode: string; padding: string } => {
  const config = envCrypto.getConfigInfo()
  return {
    key: `${config.key.substring(0, 4)}...${config.key.substring(config.key.length - 4)}`,
    iv: `${config.iv.substring(0, 4)}...${config.iv.substring(config.iv.length - 4)}`,
    mode: config.mode,
    padding: config.padding
  }
}

// /**
//  * 创建不同模式的加密实例
//  */
// export const createCryptoInstance = {
//   // ECB 模式（无 IV）
//   ECB: (key: string) => new AESCrypto({
//     key,
//     mode: CryptoJS.mode.ECB
//   }),

//   // CBC 模式（需要 IV）
//   CBC: (key: string, iv: string) => new AESCrypto({
//     key,
//     mode: CryptoJS.mode.CBC,
//     iv
//   }),

//   // CTR 模式（需要 IV）
//   CTR: (key: string, iv: string) => new AESCrypto({
//     key,
//     mode: CryptoJS.mode.CTR,
//     iv
//   })
// }
/**
 * MD5 加密工具
 */
export class MD5Crypto {
  /**
   * MD5 加密并转换为大写
   * @param data 要加密的数据
   * @returns 大写的 MD5 字符串
   */
  static encrypt(data: any): string {
    try {
      const dataStr = typeof data === 'string' ? data : JSON.stringify(data)
      return CryptoJS.MD5(dataStr).toString().toUpperCase()
    } catch (error) {
      console.error('MD5 encryption failed:', error)
      throw new Error('MD5 encryption failed')
    }
  }

  /**
   * 对密码进行 MD5 加密（专门用于登录）
   * @param password 密码
   * @returns 大写的 MD5 密码
   */
  static encryptPassword(password: string): string {
    return this.encrypt(password)
  }

  /**
   * 对对象进行 MD5 加密（用于签名等）
   * @param obj 要加密的对象
   * @returns 大写的 MD5 字符串
   */
  static encryptObject(obj: Record<string, any>): string {
    // 对对象按键排序，确保加密结果一致
    const sortedObj = Object.keys(obj).sort().reduce((result: any, key) => {
      result[key] = obj[key]
      return result
    }, {})

    return this.encrypt(JSON.stringify(sortedObj))
  }
}

// 导出便捷函数
export const md5Encrypt = (data: any): string => MD5Crypto.encrypt(data)
export const md5EncryptPassword = (password: string): string => MD5Crypto.encryptPassword(password)
