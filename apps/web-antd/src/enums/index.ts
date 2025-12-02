export enum TemplateType {
  /**
   * 私信
   */
  inbox = 1,
  /**
   * 邀约
   */
  Invitation  = 2,
}

export enum UserType {
  /**
   * 商家 merchant
   */
  merchant = '0',
  /**
   * 机构 institution
   */
  institution = '1',
}

export const platformTextMap = {
  [UserType.merchant]: '商家',
  [UserType.institution]: '机构',
};
