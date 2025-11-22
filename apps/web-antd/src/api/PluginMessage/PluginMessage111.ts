/**
 * @description 插件通信 API
 * 用于在页面和插件之间发送和接收消息
 */
export class PluginMessage {
  private eventType: string;
  private params?: any;

  constructor(eventType: string, params?: any) {
    this.eventType = eventType;
    this.params = params;
  }

  /**
   * 发送消息到插件
   */
  send() {
    let serializableData = this.params;
    try {
      serializableData = JSON.parse(JSON.stringify(this.params));
    } catch (error) {
      console.error('数据无法序列化', error);
      serializableData = null;
    }
    if (!serializableData) {
      window.parent.postMessage(
        {
          type: this.eventType,
          timestamp: Date.now(),
          origin: window.location.href,
        },
        '*',
      );
    } else {
      window.parent.postMessage(
        {
          type: this.eventType,
          data: serializableData,
          timestamp: Date.now(),
          origin: window.location.href,
        },
        '*',
      );
    }
  }

  /**
   * 在页面中接收来自插件的消息
   * @param callback 回调函数 处理接收到的消息，第三个参数是取消监听的函数
   * @param options 配置选项
   * @returns 取消监听的函数
   *
   * @example
   * const pm = new PluginMessage('eventType');
   * pm.receive((event, data, cancel) => {
   *   if (event === 'someEvent') {
   *     // 处理 someEvent 事件
   *     // 可以在回调内部调用cancel()取消监听
   *     cancel();
   *   }
   * });
   * // 也可以外部取消监听
   * const cancel = pm.receive((event, data, cancel) => { ... });
   * cancel();
   *
   * // 使用once选项，只监听一次指定类型的事件
   * pm.receive((event, data, cancel) => {
   *   // 处理消息
   * }, { once: true });
   */
  receive(
    callback: (event: string, data: any, cancel: () => void) => void,
    errorHandler?: (error: any) => void,
    options?: { once?: boolean },
  ) {
    const cancel = () => window.removeEventListener('message', handler);

    const handler = (event: MessageEvent) => {
      // 使用 event.origin 验证来源
      // if (event.origin !== 'https://expected.sender.com') return;
      const { response } = event.data;
      if (!response) return;

      if (response.success) {
        // 如果设置了once选项且事件类型匹配，则在处理后自动取消监听
        if (options?.once && response.type === this.eventType) {
          callback(response.type, response.data, cancel);
          cancel();
        } else {
          callback(response.type, response.data, cancel);
        }
      } else {
        if (errorHandler) errorHandler(response.error);
        else console.error(response.error);
        // todo: 可以添加一个全局的错误通知
      }
    };

    window.addEventListener('message', handler);

    return cancel;
  }

  /**
   * 获取扩展ID的测试方法
   */
  static getExtensionsId() {
    // return window.location.href.split('/')[2];
    const pm = new PluginMessage('getExtensionsId');
    pm.send();
    debugger;
    pm.receive((data) => {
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
      window.parent.postMessage(message, 'chrome-extension://' + data);
    });
  }
}

let messageId = 0;
