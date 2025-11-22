import { tkRequestClient } from '#/api/tk-request';
import { useShopStore } from '#/store';

const api = {
  option: '/oec/affiliate/creator/marketplace/option',
  token: '/affiliate/lux/feelgood/token',
};
const shopStore = useShopStore();
const baseQuery = shopStore.queryParams; // 超多东西，后面再完善吧，完善前还用不了
/**
 * 获取筛选条件
 */
export async function getMarketplaceOption() {
  return tkRequestClient.get(api.option, { params: { ...baseQuery } });
}
/**
 * 刷新token
 */
export async function refreshTokenApi() {
  return tkRequestClient.get(api.token, { params: { ...baseQuery } });
}
