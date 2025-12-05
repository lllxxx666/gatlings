import dayjs from 'dayjs';
import type { ReceiveOptions } from '../modules/core/reconstruction';
import PluginMessage from "../modules/core/reconstruction";
import UpdataRecord from '../modules/core/UpdataRecord';
import type { PluginMessageOptions, ReceiveCallback } from "../types";

const eventTypes: string[] = ['sendMessage', 'stopSendMessage'];


class TargetInbox extends PluginMessage {
  private readonly _eventType = eventTypes[0];
  private readonly stopCmd = eventTypes[1];
  private updataRecord: UpdataRecord;
  constructor(
    params?: any,
    options: PluginMessageOptions = {
      autoCancel: false,
      once: false,
    },
  ) {
    super(eventTypes[0]!!, params, options);
    this.updataRecord = new UpdataRecord('inbox');
  }

  override receive() {
    const messageCallbacks: ReceiveOptions = {
      // callback: (response) => {
      //   const { isSuccess, data } = response;
      //   console.log('[TargetInbox] callback');
      //   console.log(isSuccess, data);
      // },
      successCallback: (data) => {
        console.log('[TargetInbox] successCallback');
        console.log(data);
        if (data.work_status) {
          // 任务未结束-持续监听
          this.updataRecord.updataRecord(data);
        } else {
          // 任务结束-取消监听
          this.updataRecord.endUpdataRecord(data, 'success');
          super.removeEventListener();
        }
      },
      errorCallback: (error) => {
        this.updataRecord.endUpdataRecord(error, 'error');
        console.warn(
          `${eventTypes[0]}Response: '接收信息时出错'; caused by: ${error}`,
        );
      },
    };
    return super.receive(messageCallbacks);
  }

  startTask() {
    this.send();
    this.receive();
  }

  /**
   * 停止任务
   * @param callback
   * @argument 不能影响对执行记录的消息监听
   */
  stopTask(stopCallback: () => void) {
    this.sendCmd(this.stopCmd!);
    this.updataRecord.updataRecord({
      text: '发送停止邀约指令',
      time: dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss'),
    });
    const messageCallbacks: ReceiveOptions = {
      callback: () => {
        stopCallback();
        this.removeEventListener();
      },
    };
    super.receive(messageCallbacks);
  }
}
export { TargetInbox };
