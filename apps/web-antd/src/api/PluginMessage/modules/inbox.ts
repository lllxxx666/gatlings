import type { ErrorHandler, PluginMessageOptions } from '../types';
import PluginMessage from '../index';
import { isDev } from '@vben/utils';
import SingletonFactory from './SingletonFactory';
import dayjs from 'dayjs';

const eventTypes: string[] = ['sendMessage', 'stopTargetInbox'];

type ReceiveCallback = (data?: any) => void;


class TargetInbox extends PluginMessage {
  private readonly _eventType = eventTypes[0];
  private infoList: any[] = [];
  private readonly updataRecord = (content: any, status?: string) => {
    return new CustomEvent('update-inbox-record', {
      detail: {
        content,
        isEnd: false,
        status: status ?? 'pending',
      },
    });
  };
  private static readonly endUpdataRecord = (content: any, status?: string) => {
    return new CustomEvent('update-inbox-record', {
      detail: {
        content,
        isEnd: true,
        status: status ?? 'success',
      },
    });
  };

  constructor(
    params?: any,
    options: PluginMessageOptions = {
      autoCancel: false,
      once: false,
    },
  ) {
    super(eventTypes[0]!!, params, options);
  }

  /**
   * 这边需要监听的是插件后台主动发送的消息，需要先完善基础类功能
   * @param callback
   * @param errorHandler
   * @returns
   */
  receiveInformation(callback: ReceiveCallback, errorHandler: ErrorHandler) {
    return this.receive(
      (eventType, response) => {
        if (eventType !== `${this._eventType}Response`) return;
        if (response.msg_type !== 'info') return;

        if (isDev) {
          console.log(`[receiveInformation]:收到信息`);
          console.log(response);
        }
        callback(response);
      },
      (error) => {
        // 除开发环境皆忽略错误
        isDev &&
          console.warn(
            `${eventTypes[0]}: '接收消息时出错'; caused by: ${error}`,
          );
        errorHandler(error);
      },
    );
  }

  receiveResult(callback: ReceiveCallback, errorHandler?: ErrorHandler) {
    return this.receive(
      (eventType, response) => {
        if (eventType !== `${this._eventType}Response`) return;
        if (response.msg_type !== 'result') return;
        callback(response.data);
      },
      (error) => {
        isDev &&
          console.warn(
            `${eventTypes[0]}: '接收结果时出错'; caused by: ${error}`,
          );

        errorHandler?.(error);
      },
    );
  }

  updataInfoList(information: any) {
    this.infoList.push(information);
  }
  // --------------- 业务功能 ------------------

  /**
   * 开始执行任务
   *
   * 1. 执行发送 this.send();
   * 2.(×) 接收结果 this.receiveResult();
   * 3. 开启信息监听 this.receiveInformation();
   * 4.(×) 获取信息 this.getInformation();
   * 4.在receiveInformation回调中更新 infoList
   *
   * @argument 当执行了stopTask 方法时，会发送一个停止任务消息，这边要进行捕获
   */
  startTask() {
    this.send();
    const cancel = this.receiveInformation(
      (data) => {
        if (data.text === '已完成所有邀约') {
          window.dispatchEvent(TargetInbox.endUpdataRecord(data));
          cancel();
        } else window.dispatchEvent(this.updataRecord(data));
      },
      (error) => {
        window.dispatchEvent(
          TargetInbox.endUpdataRecord(
            {
              content: error,
              time: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
            },
            'error',
          ),
        );
        cancel();
      },
    );
  }

  static stopTask(callback: ReceiveCallback) {
    const _eventType = eventTypes[1] as string;
    const stopPm = new PluginMessage(_eventType);
    stopPm.send();

    const cancel = stopPm.receive(
      (eventType, _response) => {
        if (eventType !== `${_eventType}Response`) return;
        window.dispatchEvent(TargetInbox.endUpdataRecord({
          content: '已手动停止邀约',
          time: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
        }));
        // 处理消息
        callback(_response);
        cancel();
        stopPm.destroy();
      },
      (error) => {
        // 处理错误
        isDev &&
          console.warn(
            `${_eventType}: '停止私信任务出错'; caused by: ${error}`,
          );
        cancel();
        stopPm.destroy();
      },
    );
  }

  getInformation() {
    return this.infoList;
  }
}

//导出单例的实例
const singleton = (params?: any, options?: PluginMessageOptions) =>
  SingletonFactory.create(
    'TargetInbox',
    () => new TargetInbox(params, options),
  );

  // 将静态方法附加到单例函数上
singleton.stopTask = TargetInbox.stopTask;
export { TargetInbox };
export default singleton;
