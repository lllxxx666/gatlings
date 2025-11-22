import type {
  SendMessageData,
  ReceiveMessageData,
  PluginMessageOptions,
  ReceiveCallback,
  ErrorHandler,
  CancelListener,
  ReceiveMessage,
  AsyncReceiveOptions,
  AsyncReceiveResult,
} from './types';

import { isDev } from '@vben/utils';

/**
 * @description 插件通信 API
 * 用于在页面和插件之间发送和接收消息
 *
 * @param options 选项对象 default: {
 *    once: false,
 *    autoCancel: true,
 *    timeout: 30000, // 默认30秒超时
 *    targetOrigin: '*',}
 *
 * @argument once 的优先级大于autoCancel； autoCancel 的优先级大于timeout
 *
 * @example
 * const pm = new PluginMessage('eventType', { key: 'value' }, { once: true });
 * pm.send();
 * const cancel = pm.receive((event, data) => {
 *   // 处理消息
 * }, (error) => {
 *   // 处理错误
 * });
 * @example
 * // 外部取消监听
 * const pm2 = new PluginMessage('anotherEvent');
 * const cancel2 = pm2.receive((event, data) => {
 *  // 处理消息
 * });
 * // 需要时调用取消监听
 * cancel2();
 * // 最后销毁实例释放资源
 * pm2.destroy();
 */
class PluginMessage {
  private eventType: string;
  private params?: any;
  private options: PluginMessageOptions;
  private isDestroyed: boolean = false;
  private messageHandler?: (event: MessageEvent) => void;

  constructor(
    eventType: string,
    params?: any,
    options: PluginMessageOptions = {},
  ) {
    this.eventType = eventType;
    this.params = params;
    this.options = {
      once: false,
      autoCancel: false,
      timeoutCallback: () => {},
      timeout: 30000, // 默认30秒超时
      targetOrigin: '*', // 建议在生产环境中指定具体origin
      ...options,
    };
  }

  /**
   * 发送消息到插件
   */
  send(params?: any) {
    if (this.isDestroyed) {
      isDev && console.warn('PluginMessage实例已被销毁，无法发送消息');
      return;
    }

    let serializableData = params ? params : this.params;
    try {
      serializableData = JSON.parse(JSON.stringify(this.params));
    } catch (error) {
      serializableData = null;
    }

    const messageData: SendMessageData = {
      type: this.eventType,
      timestamp: Date.now(),
      origin: window.location.href,
    };

    if (serializableData) {
      messageData.data = serializableData;
    }

    window.parent.postMessage(messageData, this.options.targetOrigin!);
  }


  /**
   * 在页面中接收来自插件的消息
   * @param callback 回调函数 处理接收到的消息
   * @param errorHandler 错误处理函数
   * @returns 取消监听的函数
   *
   * @example
   * const pm = new PluginMessage('eventType', null, { once: true });
   * const cancel = pm.receive((event, data) => {
   *   // 处理消息
   * }, (error) => {
   *   // 处理错误
   * });
   *
   * // 外部取消监听
   * cancel();
   */
  receive(
    callback: ReceiveCallback,
    errorHandler?: ErrorHandler,
  ): CancelListener {
    if (this.isDestroyed) {
      isDev && console.warn('PluginMessage实例已被销毁，无法接收消息');
      return () => {};
    }

    if (this.messageHandler) {
      isDev && console.warn('该实例已存在消息监听器，将移除之前的监听器');
      this.removeEventListener();
    }

    const cancel: CancelListener = () => {
      this.removeEventListener();
    };

    const handler = (event: MessageEvent) => {
      if (this.isDestroyed) return;

      // 验证消息来源（建议在生产环境中启用）
      // if (event.origin !== 'https://expected.sender.com') return;

      const response: ReceiveMessage = event.data;
      if (!response || !response.type) return;

      const responseData: ReceiveMessageData = response.response;
      if (responseData.success) {
        callback(response.type, responseData.data);

        // 如果设置了once选项，则在处理后自动取消监听
        if (this.options.once) {
          cancel();
        }
      } else {
        if (errorHandler) {
          errorHandler(responseData.error);
        } else {
          isDev &&
            console.error('[PluginMessage] 插件通信错误:', responseData.error);
          const errorEvent = new CustomEvent('pluginMessageError', {
            detail: responseData.error,
          });
          window.dispatchEvent(errorEvent);
        }
      }
    };

    this.messageHandler = handler;
    window.addEventListener('message', handler);

    // 设置超时自动取消
    if (
      this.options.autoCancel &&
      this.options.timeout &&
      this.options.timeout > 0
    ) {
      isDev && console.warn('该实例监听将会自动取消');
      setTimeout(() => {
        if (!this.isDestroyed && this.messageHandler === handler) {
          isDev &&
            console.warn(
              `消息接收超时 (${this.options.timeout}ms)，自动取消监听`,
            );
          if (this.options.timeoutCallback) {
            this.options.timeoutCallback();
          }
          cancel();
        }
      }, this.options.timeout);
    }

    return cancel;
  }

  async receiveAsync(): Promise<any> {
    return new Promise((resolve, reject) => {
      const cancel = this.receive(
        (_, data) => {
          cancel();
          resolve(data);
        },
        (error) => {
          reject(new Error(error));
        },
      );
    });
  }
  /**
   * 异步接收消息 - 返回Promise，解决回调地狱问题
   * @param options 异步接收选项
   * @returns Promise<AsyncReceiveResult> 包含事件类型、数据和取消函数
   *
   * @argument 未经测试，慎用！！！
   *
   * @example
   * // 基本用法
   * const result = await pm.receiveAsync();
   * console.log(result.event, result.data);
   *
   * // 带超时和过滤条件
   * const result = await pm.receiveAsync({
   *   timeout: 5000,
   *   filter: (event, data) => event === 'specificEvent'
   * });
   *
   * // 可以随时取消
   * const promise = pm.receiveAsync();
   * promise.then(result => {
   *   // 收到消息
   *   result.cancel(); // 手动取消监听
   * });
   */
  receiveAsync0(
    options: AsyncReceiveOptions = {},
  ): Promise<AsyncReceiveResult> {
    return new Promise((resolve, reject) => {
      if (this.isDestroyed) {
        reject(new Error('PluginMessage实例已被销毁，无法接收消息'));
        return;
      }

      // 合并超时设置
      const timeout = options.timeout || this.options.timeout;
      let timeoutId: number | undefined;

      const cancel: CancelListener = () => {
        this.removeEventListener();
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      };

      const handler = (event: MessageEvent) => {
        if (this.isDestroyed) return;

        const response: ReceiveMessage = event.data;
        if (!response || !response.type) return;

        const responseData: ReceiveMessageData = event.data;
        // 应用过滤条件
        if (
          options.filter &&
          !options.filter(response.type, responseData.data)
        ) {
          return;
        }

        if (responseData.success) {
          // 清理资源
          cancel();

          // 解析Promise
          resolve({
            event: response.type,
            data: responseData.data,
            cancel,
          });
        } else {
          // 清理资源并拒绝Promise
          cancel();
          reject(new Error(responseData.error || '插件通信未知错误'));
        }
      };

      this.messageHandler = handler;
      window.addEventListener('message', handler);

      // 设置超时
      if (timeout && timeout > 0) {
        timeoutId = window.setTimeout(() => {
          if (!this.isDestroyed && this.messageHandler === handler) {
            if (this.options.timeoutCallback) {
              this.options.timeoutCallback();
            }
            reject(new Error(`消息接收超时 (${timeout}ms)`));
          }
        }, timeout);
      }

      // 如果设置了once，发送后自动设置超时
      if (this.options.once) {
        this.send();
      }
    });
  }

  /**
   * 移除事件监听器
   */
  private removeEventListener() {
    if (this.messageHandler) {
      window.removeEventListener('message', this.messageHandler);
      this.messageHandler = undefined;
    }
  }

  /**
   * 销毁实例，释放资源
   */
  destroy() {
    if (this.isDestroyed) return;

    this.removeEventListener();
    this.isDestroyed = true;
    this.params = null;
  }

  /**
   * 测试用例： 获取扩展ID
   */
  static getExtensionsId() {
    const pm = new PluginMessage('getExtensionsId', null, { once: true });

    pm.receive((event, data) => {
      console.log('收到扩展ID', data);

      const message = {
        type: 'FROM_IFRAME',
        action: 'DIRECT_TO_BACKGROUND',
        requestId: `msg_${Date.now()}_${++messageId}`,
        payload: {
          action: 'BROADCAST_TO_ALL_TABS',
          message: `广播消息来自iframe at ${new Date().toLocaleTimeString()}`,
        },
      };

      // 使用收到的扩展ID作为目标origin
      window.parent.postMessage(message, `chrome-extension://${data}`);
    });

    pm.send();

    // 由于设置了once: true，收到响应后会自动销毁
  }
}

let messageId = 0;


export default PluginMessage;
