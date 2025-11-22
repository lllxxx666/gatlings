/**
 * @description 插件通信 API
 * 用于在页面和插件之间发送和接收消息
 */
export function send(event: string, data?: any) {
   return () => {
    let serializableData = data;
    try {
      serializableData = JSON.parse(JSON.stringify(data));
    } catch (error) {
      console.error('数据无法序列化', error);
      serializableData = null;
    }
    if (!serializableData) {
      window.parent.postMessage(
        {
          type: event,
          timestamp: Date.now(),
          origin: window.location.href,
        },
        '*',
      );
    } else {
      window.parent.postMessage(
        {
          type: event,
          data: serializableData,
          timestamp: Date.now(),
          origin: window.location.href,
        },
        '*',
      );
    }
   }
}
let count =0;
/**
 * 在页面中接收来自插件的消息
 * 一次性监听消息，返回取消监听的函数
 * @param callback 回调函数 处理接收到的消息，第三个参数是取消监听的函数
 * @returns 取消监听的函数
 *
 * @example
 * receive((event, data, cancel) => {
 *   if (event === 'someEvent') {
 *     // 处理 someEvent 事件
 *     // 可以在回调内部调用cancel()取消监听
 *     cancel();
 *   }
 * });
 * // 也可以外部取消监听
 * const cancel = receive((event, data, cancel) => { ... });
 * cancel();
 */
export function receive(
  callback: (event: string, data: any, cancel: () => void) => void,
  errorHandler?: (error: any) => void
) {
  const cancel = () => window.removeEventListener('message', handler);
  const handler = function (event: MessageEvent) {
    // 使用 event.origin 验证来源
    // if (event.origin !== 'https://expected.sender.com') return;
    const { response } = event.data;
    if (!response) return;
    console.log(`count:${count} 基础监听器${response.type}监听成功 data:${response.data.text}`);
    console.log(
      `count:${count} 基础监听器${response.msg_type}监听成功 data:${response.data.text}`,
    );
    // event.data.data;
    count ++;
    if (response.success) callback(response.msg_type, response.data, cancel);
    else {
      if (errorHandler) errorHandler(response.error);
      else console.error(response.error);
      // todo: 可以添加一个全局的错误通知
    }
  };

  window.addEventListener('message', handler);

  return cancel;
}


let messageId = 0;
/**
 * Test
 */
export function getExtensionsId() {
  // return window.location.href.split('/')[2];
  send('getExtensionsId')();
  debugger;
  receive((data) => {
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
