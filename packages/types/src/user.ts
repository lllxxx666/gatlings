import type { BasicUserInfo } from '@vben-core/typings';

/** 用户信息 */
interface UserInfo extends BasicUserInfo {
  /**
   * 用户描述
   */
  desc: string;
  /**
   * 首页地址
   */
  homePath: string;

  /**
   * accessToken
   */
  token: string;
  /**
   * 账户
   */
  account: string;
  /**
   * 子账户
   */
  sub_accounts: any[];
  /**
   * 激活计划
   */
  activation_plan?: any;
}

export type { UserInfo };
