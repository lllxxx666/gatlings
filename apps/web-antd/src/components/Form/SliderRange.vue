<script lang='ts' setup generic="T extends [number, number] = [number, number]">
import SliderRange from '../SliderRange/index.vue';
import { Dropdown, Input, Menu } from 'ant-design-vue';
import { computed } from 'vue';

interface R {left_bound: number, right_bound: number}
// Props
const props = defineProps<{
  value?: R;
  placeholder?: string;
  config?: any;
  maxValue?: number
}>();

// Emits
const emit = defineEmits<{
  (e: 'update:value', value: T): void;
}>();

// 内部值
const internalValue = computed<T>({
  get: () => props.value || [1000, 10000] as T,
  set: (val) => emit('update:value', val)
});


// 显示文本
const displayText = computed(() => {
  const [min, max] = internalValue.value;
  if (min === 1000 && max === 10000) {
    return props.placeholder || '粉丝数';
  }
  return `${min.toLocaleString()} - ${max.toLocaleString()}`;
});
</script>

<template>
<div>
  <Dropdown :trigger="['click']">
    <Input
      type="text"
      :placeholder="placeholder || '粉丝数'"
      :value="displayText"
      readonly
    />
    <template #overlay>
      <Menu>
        <div class="p-2">
          <SliderRange
            :value="internalValue"
            :config="config"
            @update:value="(val) => internalValue = val"
          />
        </div>
      </Menu>
    </template>
  </Dropdown>
</div>
</template>

<style lang='less' scoped>
</style>
