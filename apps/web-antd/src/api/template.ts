import { requestClient } from '#/api/request';

const url = '/user/tk_template';

/**
 * 创建
 */
export async function create(data: any) {
  return requestClient.post(url, data);
}

/**
 * 删除
 */
export async function del(id: number) {
  return requestClient.delete(`${url}/${id}`);
}

/**
 * 详情
 */
export async function detail(id: number) {
  return requestClient.get(`${url}/${id}`);
}

/**
 * 列表
 */
export async function list(params: any) {
  return requestClient.get(url, {params});
}
/**
 * 下拉列表
 */
export async function selectorList(params: any) {
  return requestClient.get('/user/tk_template/drop_down', {params});
}
