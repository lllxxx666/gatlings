import { isDev, isEmpty } from "@vben/utils";
import type { CancelListener, PluginMessageOptions, ReceiveMessage, ReceiveMessageData, SendMessageData } from "../../types";

interface CallbackResponse {
  isSuccess: boolean;
  data?: any;
}
type MessageHandler = ((event: MessageEvent) => void | Promise<void>) | null;
type ReceiveCallback = (response: CallbackResponse) => void;

interface ReceiveOptions {
  callback?: ReceiveCallback;
  successCallback?: (data: any) => void;
  errorCallback?: (error: any) => void;
}

// todo: 为了提供链式调用的支持，还需要改进一部分
class PluginMessage {
  private eventName: string;
  private readonly nullParams: Symbol = Symbol('nullParams');
  private params: any;
  private options: PluginMessageOptions;
  private isDestroyed: boolean = false;

  private messageHandler: MessageHandler = null;
  private messageCallbacks: ReceiveOptions | null = null;
  /**
   * 前提：本项目将作为浏览器插件popup页面中的iframe，需要接收来自插件的消息
   * 下面是插件popup页面中的部分js代码：接收background.js的消息并向iframe转发消息
   * chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      // 处理特定类型的消息
      if (request.type === 'sendMessage') {
        const data = request.data
        targetIframe.contentWindow.postMessage({
            type: `${request.msg_type}Response`, // 回传类型加Response后缀，如getTiktokTabs -> getTiktokTabsResponse
            response: data,
            timestamp: Date.now()
        }, '*');
        sendResponse({success: true});
        return true;
      }
    });
   *
   * 设计思想：一个PluginMessage对应一个事件的发送与接收
   * 插件中的设计，若插件收到消息的事件名为XX,则向iframe发送消息的事件名为XXResponse
   * 发送时存在两种场景：
   *    1. 发送的是指令，仅传递事件名，而不携带参数
   *    2. 发送的是请求，传递事件名和参数
   * 接收时存在两种场景：
   *    1. iframe -> background.js 仅发送消息，不需要监听消息回调
   *    2. iframe -> background.js 发送消息，并监听消息回调
   *       2.1 监听是一次性的，收到回复即可关闭监听
   *       2.2 监听可手动取消功能，将持续接收消息，直到满足条件再手动关闭消息监听
   * 实现：
   *    1. 实现发送&接收消息功能 (满足上面的场景需求)
   *    2. 实现接收信息后可自动/手动取消功能
   * 后续优化：
   *    为PluginMessage添加一个管理类，管理所有PluginMessage实例，统一处理垃圾回收问题。
   *      使用weakset|weakmap解决垃圾回收问题
   */

  constructor(
    eventName: string,
    params?: any,
    options: PluginMessageOptions = {},
  ) {
    this.eventName = eventName;
    this.params = isEmpty(params) ? this.nullParams : params;
    this.options = {
      autoCancel: false,
      once: false,
      needTypeCheck: true,
      timeoutCallback: () => {},
      timeout: 30000, // 默认30秒超时
      targetOrigin: '*', // 在生产环境中指定具体origin
      ...options,
    };
  }

  // ---------------------------- 发送消息逻辑 ----------------------------
  private handleSend = (eventName: string, data: any) => {
    const message: SendMessageData = {
      type: eventName,
      timestamp: Date.now(),
      origin: window.location.href,
    };
    if (data === this.nullParams) {
      // 空参数不发送
    } else {
      message.data = data;
    }

    window.parent.postMessage(message, this.options.targetOrigin!);
  };

  private onBeforeSend() {
    if (this.isDestroyed) {
      isDev && console.warn('PluginMessage实例已被销毁，无法发送消息');
      return void 0;
    }
    return true;
  }

  /**
   * 发送信息
   * @param options 当前仅支持对参数进行覆盖，未来可扩展
   * @description 不传参数时按照构造时的参数默认发送
   * @description 支持链式调用
   */
  send(options?: any) {
    if (!this.onBeforeSend()) return;

    const { params } = options || {};
    let sendParams;
    if (isEmpty(params)) {
      sendParams = this.params;
    } else {
      sendParams = params;
    }

    this.handleSend(this.eventName, sendParams);
    return this;
  }

  sendCmd(eventName: string) {
    if (!this.onBeforeSend()) return;
    this.handleSend(eventName, this.nullParams);
  }
  /**
   * 发送请求
   * @deprecated 支持支持链式调用
   * @deprecated 对应的消息接收函数应该保持监听直到手动取消，这里不做强制限制
   * @param eventName
   * @param data
   * @returns
   */
  sendRequest(eventName: string, data: any) {
    if (!this.onBeforeSend()) return;
    this.handleSend(eventName, data);
    return this;
  }

  // ---------------------------- 接收消息逻辑 ----------------------------

  checkMessageType(event: string) {
    return event === `${this.eventName}Response`;
  }
  onBeforeReceive() {
    if (this.isDestroyed) {
      isDev && console.warn('PluginMessage实例已被销毁，无法接收消息');
      return void 0;
    }

    if (this.messageHandler) {
      isDev && console.warn('该实例已存在消息监听器，将移除之前的监听器');
      this.removeEventListener();
    }

    // todo: 验证消息来源
    // if (event.origin !== this.options.targetOrigin) return;
    return true;
  }
  handleCallback = (response: ReceiveMessageData) => {
    const { success } = response;
    if (success) {
      const data = (response as ReceiveMessageData).data ?? null;
      this.messageCallbacks?.callback?.({ isSuccess: true, data });
      this.messageCallbacks?.successCallback?.(data);
    } else {
      const error = (response as ReceiveMessageData).error ?? null;
      this.messageCallbacks?.callback?.({
        isSuccess: false,
        data: error,
      });
      this.messageCallbacks?.errorCallback?.(error);
      isDev && console.error('[PluginMessage（重构版）] 插件通信错误:', error);
    }
  };
  handleReceive(options: ReceiveOptions) {
    this.messageCallbacks = options;
    const handler = (event: MessageEvent) => {
      if (isEmpty(event.data)) return;
      // 当前不去考虑异步性问题

      const eventData: ReceiveMessage = event.data;
      const { response, type } = eventData;
      if (this.options.needTypeCheck && !this.checkMessageType(type)) return;
      if (isEmpty(response)) return;

      this.handleCallback(response);

      if (this.options.autoCancel) {
        this.removeEventListener();
      } else this.handleCancel();
    };

    return handler;
  }

  /**
   * @description 当配置了 autoCancel时，将会在收到消息后自动取消监听
   * once 其实对应的非持久化监听，once 为true时，表示监听一次，超时自动取消
   * once 为false时，表示持久化监听，需要手动取消监听
   */
  private handleCancel() {
    const { once, timeout, timeoutCallback } = this.options;
    if (once) {
      setTimeout(() => {
        isDev && console.warn('消息接收超时，取消监听');
        timeoutCallback?.();
        this.removeEventListener();
      }, timeout);
    }
  }

  // 不要使用updateCallbacks，目前没有写
  // 对updateCallbacks的实现，我打算用Proxy，先记下
  receive(options: ReceiveOptions) {
    if (!this.onBeforeReceive()) return [this.removeEventListener];
    const cancel: CancelListener = () => {
      this.removeEventListener();
    };
    const callbacks = options;
    const updateCallbacks = (newOptions: ReceiveOptions) => {
      Object.assign(callbacks, newOptions);
    };

    const handler = this.handleReceive(callbacks);

    window.addEventListener('message', handler);

    return [cancel, updateCallbacks];
  }

  // ---------------------------- Base Function ----------------------------
  // static create<T extends PluginMessage>(
  //   className: string,
  //   params?: any,
  //   options?: PluginMessageOptions,
  // ) {
  //   return new PluginMessage(className, params, options);
  // }
  // static get<T extends PluginMessage>(
  //   className: string,
  //   params?: any,
  //   options?: PluginMessageOptions,
  // ) {
  //   return PluginMessage.create<T>(className, params, options);
  // }

  // todo: 未完成，还会修改的
  removeEventListener() {
    if (this.isDestroyed) return;
    if (!this.messageHandler) return;
    window.removeEventListener('message', this.messageHandler);
    this.messageHandler = null;
  }

  /**
   * @description 将实例标记为销毁状态，重置内部状态，实例的资源回收将由管理类负责
   *
   */
  destroy() {
    if (this.isDestroyed) return;

    this.removeEventListener();
    this.isDestroyed = true;
    this.params = this.nullParams;
  }
  // ---------------------------- 额外的支持 ----------------------------

  /**
   * 设置插件消息配置
   * @description 支持支持链式调用
   * @param options
   * @returns this
   */
  setOptions(options: PluginMessageOptions) {
    this.options = {
      ...this.options,
      ...options,
    };
    return this;
  }
}

export type {
  PluginMessageOptions,
  ReceiveMessage,
  ReceiveMessageData,
  ReceiveCallback,
  CancelListener,
  ReceiveOptions,
};
export default PluginMessage;
