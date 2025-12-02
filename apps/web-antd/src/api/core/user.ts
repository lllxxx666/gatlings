import type { UserInfo } from '@vben/types';

import { requestClient, baseClient } from '#/api/request';
import { md5EncryptPassword } from '#/utils/crypto';

/**
 * 发送验证码
 */
export async function sendCode(data: any) {
  return baseClient.post('/mail/send', data);
}
/**
 * 注册
 */
export async function register(data: any) {
  data.password = md5EncryptPassword(data.password);
  return requestClient.post('/user/register', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 获取用户信息
 */
export async function getUserInfoApi() {
  return requestClient.get<UserInfo>('/user/info');
}
/**
 * 重置密码
 */
export async function postResetPassApi(data: any) {
  return requestClient.post('/user/find_pass', data);
}
/**
 * 激活
 */
export async function activateApi(data: any) {
  return requestClient.post('/user/activation', data);
}
/**
 * 绑定子账号
 */
export async function bindSubAccountApi(data: any) {
  return requestClient.post('/user/sub_account', data);
}
/**
 * 解绑子账号
 */
export async function unbindSubAccountApi(id: number) {
  return requestClient.delete(`/user/sub_account/${id}`);
}
/**
 * 登记 登录过的TK 商家/机构账号
 */
export async function registerTkApi(data: any) {
  return requestClient.post('/user/tk_assoc', data);
}
