import type { ErrorHandler, PluginMessageOptions } from '../types';
import PluginMessage from '../index';
import { isDev, isEmpty } from '@vben/utils';
import SingletonFactory from './SingletonFactory';
import dayjs from 'dayjs';

const eventTypes: string[] = ['creatorsCollect', 'stopCreatorsCollect'];

type ReceiveCallback = (data?: any) => void;
interface PageParams {
  total: number;
  pageSize: number;
  currentPage: number;
}

class TargetCollectJoy extends PluginMessage {
  private readonly _eventType = eventTypes[0];
  private infoList: any[] = [];
  static dataSource: any[] = []; // 存储数据源
  private static dataList: any[] = [];
  private readonly updataRecord = (content: any, status?: string) => {
    return new CustomEvent('update-collectjoy-record', {
      detail: {
        content,
        isEnd: false,
        status: status ?? 'pending',
      },
    });
  };
  private static readonly endUpdataRecord = (content: any, status?: string) => {
    return new CustomEvent('update-collectjoy-record', {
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
        if (response.msg_type === 'result') {
          this.handleResult(response);
          return;
        } else if (response.msg_type !== 'info') return;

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
            `${eventTypes[0]}Response: '接收消息时出错'; caused by: ${error}`,
          );
        errorHandler(error);
      },
    );
  }
  handleResult(data: any) {
    if (!data.work_status) {
      let responseDataList = data.text.creator_detail ?? [];
      TargetCollectJoy.dataSource = responseDataList;
      TargetCollectJoy.dataList = this.handleResponseData(responseDataList);
      window.dispatchEvent(TargetCollectJoy.endUpdataRecord(data));
    }
  }

  // receiveResult(callback: ReceiveCallback, errorHandler?: ErrorHandler) {
  //   return this.receive(
  //     (eventType, response) => {
  //       if (eventType !== `${this._eventType}Response`) return;
  //       if (response.msg_type !== 'result') return;

  //       if (isDev) {
  //         console.log(`[receiveResult]:收到信息`);
  //         console.log(response);
  //       }
  //       callback(response);
  //     },
  //     (error) => {
  //       isDev &&
  //         console.warn(
  //           `${eventTypes[0]}Response: '接收结果时出错'; caused by: ${error}`,
  //         );

  //       errorHandler?.(error);
  //     },
  //   );
  // }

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
   * 5. receiveResult 负责发送结束事件
   *
   * @argument 当执行了stopTask 方法时，会发送一个停止任务消息，这边要进行捕获
   */
  startTask() {
    this.send();
    const cancel = this.receiveInformation(
      (data) => {
        if (!data.work_status) {
          window.dispatchEvent(TargetCollectJoy.endUpdataRecord(data));
          cancel();
        } else window.dispatchEvent(this.updataRecord(data));
      },
      (error) => {
        window.dispatchEvent(
          TargetCollectJoy.endUpdataRecord(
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
    // const cancel1 = this.receiveResult((data) => {
    //   if (!data.work_status) {
    //     // todo: 结束时更新数据
    //     let responseDataList = data.text.creator_detail ?? [];
    //     TargetCollectJoy.dataSource = responseDataList;
    //     TargetCollectJoy.dataList = this.handleResponseData(responseDataList);
    //     window.dispatchEvent(TargetCollectJoy.endUpdataRecord(data));
    //     cancel1();
    //   }
    // });
  }

  static stopTask(callback: ReceiveCallback) {
    const _eventType = eventTypes[1] as string;
    const stopPm = new PluginMessage(_eventType);
    stopPm.send();

    const cancel = stopPm.receive(
      (eventType, _response) => {
        if (eventType !== `${_eventType}Response`) return;
        window.dispatchEvent(
          TargetCollectJoy.endUpdataRecord({
            content: '已手动停止数据收集任务',
            time: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
          }),
        );
        // 处理消息
        callback(_response);
        cancel();
        stopPm.destroy();
      },
      (error) => {
        // 处理错误
        isDev &&
          console.warn(
            `${_eventType}: '停止数据收集任务出错'; caused by: ${error}`,
          );
        cancel();
        stopPm.destroy();
      },
    );
  }

  /**
   * 处理达人数据信息 （不用处理了，后台直接处理好）
   *
   * 必须在end时处理好，在界面上从这个类中读取
   * @returns
   */
  handleResponseData(responseDataList: any[]) {
    if (isEmpty(responseDataList)) return [];
    // @ts-ignore
    return responseDataList.map((item) => {
      let { OneCategory, ThreeCategory, TwoCategory, ...reset } = item.detail;
      return {
        nickname: item.nickname,
        category_list: [OneCategory, TwoCategory, ThreeCategory],
        ...reset,
      };
    });
  }

  /**
   * 提供分页查询功能
   * 响应数据是按照VxeTable组件的要求返回的
   * 后续可以支持按传入的配置返回数据
   * @returns { items: any[], total: number }
   */
  static getDataList(pageParams: PageParams) {
    const { currentPage, pageSize } = pageParams;
    let copyData = TargetCollectJoy.dataList;
    const data = copyData.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    );

    return {
      items: data,
      total: copyData.length,
    };
  }

  getInformation() {
    return this.infoList;
  }
}

//导出单例的实例
const singleton = (params?: any, options?: PluginMessageOptions) =>
  SingletonFactory.create(
    'TargetCollectJoy',
    () => new TargetCollectJoy(params, options),
  );

  // 将静态方法附加到单例函数上
singleton.stopTask = TargetCollectJoy.stopTask;
singleton.dataSource = TargetCollectJoy.dataSource;
singleton.getDataList = TargetCollectJoy.getDataList;
export { TargetCollectJoy };
export default singleton;
