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
  /**
   * 过期时间
   */
  expire_time: string;
  parent_id: string | number;
  /**
   * 登录过的TK 商家|机构账号
   */
  tk_assoc: string[] | number[];
}

export type { UserInfo };
