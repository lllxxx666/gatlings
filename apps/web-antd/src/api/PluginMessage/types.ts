/**
 * 插件通信消息类型定义
 */

// 发送消息的数据结构
export interface SendMessageData {
  type: string;
  data?: any;
  timestamp: number;
  origin: string;
  requestId?: string;
}

// 接收消息的数据结构
export interface ReceiveMessage {
  response: ReceiveMessageData;
  timestamp: number;
  type: string;
}
export interface ReceiveMessageData {
  data?: any;
  success: boolean;
  error?: any;
  requestId?: string;
}

// 插件通信配置选项
export interface PluginMessageOptions {
  once?: boolean;
  autoCancel?: boolean;
  timeout?: number;
  targetOrigin?: string;
  timeoutCallback?: () => void;
}

// 接收回调函数类型
export type ReceiveCallback = (event: string, data: any) => void;

// 错误处理函数类型
export type ErrorHandler = (error: any) => void;

// 取消监听函数类型
export type CancelListener = () => void;


// -------------- 异步优化 --------------

// 异步接收的返回类型
export interface AsyncReceiveResult {
  event: string;
  data: any;
  cancel: CancelListener;
}

// 异步接收选项
export interface AsyncReceiveOptions {
  timeout?: number;
  filter?: (event: string, data: any) => boolean;
}
