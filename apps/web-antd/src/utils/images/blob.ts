/**
 * 从 Blob URL 读取 Blob 对象
 * @param blobUrl 临时 Blob URL
 * @returns 完整 Blob 对象
 */
const readBlobFromBlobUrl = async (blobUrl: string): Promise<Blob> => {
  const response = await fetch(blobUrl);
  debugger;
  if (!response.ok) {
    throw new Error('读取 Blob URL 失败');
  }
  const blob = await response.blob();
  return blob;
};

/**
 * 将 Blob 转为 Base64 编码（跨主机可直接访问）
 * @param blob 原始 Blob 对象
 * @returns Base64 字符串
 */
const convertBlobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(blob);
  });
};

const convertBlobUrlToBase64 = async (blobUrl: string): Promise<string> => {
  const blob = await readBlobFromBlobUrl(blobUrl);
  const base64 = await convertBlobToBase64(blob);
  return base64;
};
export { readBlobFromBlobUrl, convertBlobToBase64, convertBlobUrlToBase64 };
