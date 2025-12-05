/**
 * 异步 map 工具函数：等待所有异步回调完成，返回结果数组
 * @param arr 原数组
 * @param callback 异步回调函数
 * @returns 异步操作结果数组
 *
 * @example
 * asyncMap([1, 2, 3], fetchData).then(res => {
    console.log(res); // [2, 4, 6]
  });
 */
const asyncMap = async <T, U>(
  arr: T[],
  callback: (item: T, index: number, array: T[]) => Promise<U>,
): Promise<U[]> => {
  const promiseArr = arr.map(async (item, index, array) => {
    return await callback(item, index, array);
  });
  return Promise.all(promiseArr);
};

/**
 * 按顺序执行
 * @param arr
 * @param callback
 * @returns
 * @example
 * asyncMapSerial([1, 2, 3], fetchData).then(res => console.log(res));
 */
const asyncMapSerial = async <T, U>(
  arr: T[],
  callback: (item: T) => Promise<U>,
): Promise<U[]> => {
  const result: U[] = [];
  for (const item of arr) {
    const res = await callback(item);
    result.push(res);
  }
  return result;
};


/**
 * 带并发限制的异步 map 工具函数
 * @param arr 原数组
 * @param callback 异步回调函数（接收数组元素、索引，返回 Promise）
 * @param limit 最大并发数（默认 5，最小 1）
 * @param options 可选配置：onError 错误处理策略（'ignore' 容错/'abort' 中断，默认 'abort'）
 * @returns 异步操作结果数组（顺序与原数组一致）
 */
async function asyncMapWithLimit<T, U>(
  arr: T[],
  callback: (item: T, index: number) => Promise<U>,
  limit: number = 5,
  options: { onError?: 'ignore' | 'abort' } = {}
): Promise<(U | null)[]> {
  // 边界处理：并发数最小为 1
  const effectiveLimit = Math.max(1, limit);
  const { onError = 'abort' } = options;

  return new Promise((resolve, reject) => {
    const result: (U | null)[] = new Array(arr.length).fill(null); // 结果数组（保持顺序）
    let activeCount = 0; // 当前活跃的异步任务数
    let completedCount = 0; // 已完成的任务数
    let isAborted = false; // 是否因错误中断
    let currentIndex = 0; // 当前待执行的数组索引

    // 执行单个任务
    const runTask = async (index: number) => {
      if (isAborted || index >= arr.length) return;

      activeCount++;
      const item = arr[index];

      try {
        // 执行异步回调
        const res = await callback(item!, index);
        result[index] = res; // 按索引赋值，保证顺序
      } catch (err) {
        console.error(`asyncMapWithLimit: 处理索引 ${index} 失败`, err);
        if (onError === 'abort') {
          isAborted = true;
          reject(err); // 中断模式：直接拒绝整个 Promise
          return;
        }
        // 容错模式：结果设为 null，继续执行
        result[index] = null;
      } finally {
        activeCount--;
        completedCount++;

        // 所有任务完成：返回结果数组
        if (completedCount === arr.length) {
          resolve(result);
          return;
        }

        // 继续执行下一个任务（只要未中断且还有待执行任务）
        if (!isAborted) {
          runTask(currentIndex++);
        }
      }
    };

    // 初始化：启动第一批并发任务（数量 = 并发限制 或 数组长度）
    const initTaskCount = Math.min(effectiveLimit, arr.length);
    for (let i = 0; i < initTaskCount; i++) {
      runTask(currentIndex++);
    }
  });
}

export { asyncMap, asyncMapSerial, asyncMapWithLimit };
