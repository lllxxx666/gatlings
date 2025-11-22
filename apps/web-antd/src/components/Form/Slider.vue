<script lang='ts' setup generic="T extends number = number">
import { Dropdown, Input, Menu } from 'ant-design-vue';
import Slider from '../Slider/index.vue';

import { computed, useAttrs } from 'vue';

const attrs = useAttrs(); // 后续有时间再完善组件
const props = defineProps<{
  title?: string;
  value: number;
  placeholder?: string;
  config?: any;
  prefix?: string | (() => string);
}>();

const emit = defineEmits<{
  (e: 'update:value', value: T): void;
}>();

// 内部值
const internalValue = computed<T>({
  get: () => props.value || 100 as T,
  set: (val) => emit('update:value', val)
});



</script>
<template>
<Dropdown :trigger="['click']">
  <Input
    type="text"
    :placeholder="props.placeholder || props.title"
    :value="props.title || internalValue"
    readonly
  />
    <template #overlay>
      <Menu>
        <div class="p-2">
          <Slider
            :value="internalValue"
            :config="props.config"
            :prefix="props.prefix"
            @update:value="(val) => internalValue = val"
          />
        </div>
      </Menu>
    </template>
  </Dropdown>
</template>
<style lang='less' scoped>

</style>
