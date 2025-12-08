/**
 * 仅转换图片 Blob 为 Base64 编码（严格校验图片类型）
 * @param blob 图片文件的 Blob 对象（需为 image/* 类型）
 * @returns 图片专属的 Base64 编码（格式：data:image/xxx;base64,xxxx）
 * @throws 非图片类型/转换失败时抛出错误
 */
const convertImageBlobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    // 第一步：严格校验 Blob 为图片类型
    if (!blob.type.startsWith('image/')) {
      reject(new Error(`非图片类型 Blob，当前类型：${blob.type}`));
      return;
    }

    // 第二步：创建 FileReader 读取图片 Blob
    const reader = new FileReader();

    // 成功回调：返回图片 Base64 编码
    reader.onload = () => {
      const base64 = reader.result as string;
      // 二次校验：确保生成的是图片 Base64（避免异常）
      if (base64.startsWith('data:image/')) {
        resolve(base64);
      } else {
        reject(new Error('生成的 Base64 非图片格式'));
      }
    };

    // 失败回调：捕获转换错误
    reader.onerror = (err) => {
      reject(new Error(`图片 Blob 转换 Base64 失败：${err}`));
    };

    // 关键：用 readAsDataURL 读取图片 Blob（生成图片专属 Base64）
    reader.readAsDataURL(blob);
  });
};

// ---------------------- 配套使用：从 Blob URL 读取图片 Blob ----------------------
/**
 * 从图片 Blob URL 读取图片专属 Blob 对象
 * @param blobUrl 图片的 Blob URL（如 blob:http://xxx/xxx）
 * @returns 图片 Blob 对象
 */
const readImageBlobFromBlobUrl = async (blobUrl: string): Promise<Blob> => {
  const response = await fetch(blobUrl);
  if (!response.ok) {
    throw new Error(`读取 Blob URL 失败：HTTP ${response.status}`);
  }
  const blob = await response.blob();

  // 校验读取到的 Blob 为图片类型
  if (!blob.type.startsWith('image/')) {
    throw new Error(`Blob URL 指向非图片数据，类型：${blob.type}`);
  }
  return blob;
};

// ---------------------- 完整使用示例 ----------------------
const handleImageUpload = async (blobUrl: string) => {
  try {
    // 1. 从 Blob URL 读取图片 Blob
    const imageBlob = await readImageBlobFromBlobUrl(blobUrl);
    // 2. 转换为图片专属 Base64 编码
    const imageBase64 = await convertImageBlobToBase64(imageBlob);

    console.log('图片 Base64 编码：', imageBase64);
    // 示例输出：data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...
    return imageBase64;
  } catch (err) {
    console.error('图片处理失败：', err);
    alert('仅支持图片文件，请重新上传');
  }
};

export default handleImageUpload;
export { convertImageBlobToBase64, readImageBlobFromBlobUrl };
