<script lang='ts' setup generic="T extends [number, number] = [number, number]">
import { InputNumber, Slider } from 'ant-design-vue';
import { computed } from 'vue';

// 定义配置项接口
interface IntervalConfig {
  // 关键点映射关系：[实际值, 百分比位置]
  keyPoints: [number, number][];
  // 标记点：{实际值: 标签}
  marks: Record<number, string>;
  // 最小值
  min: number;
  // 最大值
  max: number;
  // 步长
  step: number;
}

// 默认配置
const defaultConfig: IntervalConfig = {
  keyPoints: [
    [0, 0],           // 值0 -> 0%位置
    [10000, 0.25],    // 值10000 -> 25%位置
    [100000, 0.50],   // 值100000 -> 50%位置
    [1000000, 0.75],  // 值1000000 -> 75%位置
    [10000000, 1.00]  // 值10000000 -> 100%位置
  ],
  marks: {
    0: '0',
    10000: '10k',
    100000: '100k',
    1000000: '1M',
    10000000: '10M+'
  },
  min: 0,
  max: 10000000,
  step: 100
};

// Props
const props = withDefaults(defineProps<{
  value?: T;
  config?: Partial<IntervalConfig>;
}>(), {
  value: () => [1000, 10000] as T
});

// 合并配置
const mergedConfig = computed<IntervalConfig>(() => {
  return {
    ...defaultConfig,
    ...props.config,
    marks: {
      ...defaultConfig.marks,
      ...(props.config?.marks || {})
    },
    keyPoints: props.config?.keyPoints || defaultConfig.keyPoints
  };
});

// Emits
const emit = defineEmits<{
  (e: 'update:value', value: T): void;
}>();

// 计算实际的映射关系
const computedMappings = computed(() => {
  const { keyPoints, max } = mergedConfig.value;

  // 计算滑块位置值 -> 实际值的映射
  const sliderToRealMap: [number, number][] = keyPoints.map(([realValue, percent]) => [
    max * percent, // 滑块位置值（基于百分比计算）
    realValue      // 实际值
  ]);

  // 计算实际值 -> 滑块位置值的映射
  const realToSliderMap: [number, number][] = keyPoints.map(([realValue, percent]) => [
    realValue,     // 实际值
    max * percent  // 滑块位置值（基于百分比计算）
  ]);

  return {
    sliderToRealMap,
    realToSliderMap
  };
});

// 输入框的实际值
const inputValue = computed<T>({
  get: () => props.value,
  set: (val) => emit('update:value', val)
});

// 转换实际值到滑块值
const convertRealToSlider = (realValue: number): number => {
  const { realToSliderMap } = computedMappings.value;
  const { min, max } = mergedConfig.value;

  // 查找区间并进行线性插值
  for (let i = 0; i < realToSliderMap.length - 1; i++) {
    const [realLow, sliderLow] = realToSliderMap[i];
    const [realHigh, sliderHigh] = realToSliderMap[i + 1];

    if (realValue >= realLow && realValue <= realHigh) {
      // 线性插值计算滑块值
      const ratio = (realValue - realLow) / (realHigh - realLow);
      return sliderLow + ratio * (sliderHigh - sliderLow);
    }
  }

  // 边界情况
  if (realValue < min) return min;
  return max;
};

// 转换滑块值到实际值
const convertSliderToReal = (sliderValue: number): number => {
  const { sliderToRealMap } = computedMappings.value;
  const { min, max } = mergedConfig.value;

  // 查找区间并进行线性插值
  for (let i = 0; i < sliderToRealMap.length - 1; i++) {
    const [sliderLow, realLow] = sliderToRealMap[i];
    const [sliderHigh, realHigh] = sliderToRealMap[i + 1];

    if (sliderValue >= sliderLow && sliderValue <= sliderHigh) {
      // 线性插值计算实际值
      const ratio = (sliderValue - sliderLow) / (sliderHigh - sliderLow);
      return realLow + ratio * (realHigh - realLow);
    }
  }

  // 边界情况
  if (sliderValue < min) return min;
  return max;
};

// 滑块值（用于Slider组件）
const sliderValue = computed<[number, number]>({
  get: () => [
    convertRealToSlider(inputValue.value[0]),
    convertRealToSlider(inputValue.value[1])
  ],
  set: (newSliderValue) => {
    const newInputValue: T = [
      Math.round(convertSliderToReal(newSliderValue[0])),
      Math.round(convertSliderToReal(newSliderValue[1]))
    ] as T;
    emit('update:value', newInputValue);
  }
});

// 计算标记点位置（基于百分比）
const computedMarks = computed(() => {
  const { marks, max } = mergedConfig.value;
  const result: Record<number, string> = {};

  Object.entries(marks).forEach(([realValueStr, label]) => {
    const realValue = Number(realValueStr);

    // 找到该实际值对应的百分比位置
    const keyPoint = mergedConfig.value.keyPoints.find(([value]) => value === realValue);
    if (keyPoint) {
      const [, percent] = keyPoint;
      const sliderPosition = max * percent;
      result[sliderPosition] = label;
    } else {
      // 如果找不到对应的keyPoint，则使用默认计算方式
      result[realValue] = label;
    }
  });

  return result;
});

const sliderProps = computed(() => ({
  range: true,
  step: mergedConfig.value.step,
  max: mergedConfig.value.max,
  min: mergedConfig.value.min,
  tipFormatter: null,
}));
</script>

<template>
<div class="flex flex-col gap-y-4 px-6 py-4">
  <div class="flex w-full gap-x-2 items-center">
    <InputNumber
      v-model:value="inputValue[0]"
      class="w-[160px]"
      :min="mergedConfig.min"
      :max="mergedConfig.max"
    />
    <span> - </span>
    <InputNumber
      v-model:value="inputValue[1]"
      class="w-[160px]"
      :min="mergedConfig.min"
      :max="mergedConfig.max"
    />
  </div>
  <Slider
    v-bind="sliderProps"
    v-model:value="sliderValue"
    :marks="computedMarks"
  />
</div>
</template>

<style lang='less' scoped>
</style>
