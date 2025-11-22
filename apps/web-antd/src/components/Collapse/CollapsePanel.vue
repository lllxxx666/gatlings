
<script lang='ts' setup>
import { ref } from 'vue';
import { cn } from '@vben-core/shared/utils';

interface Props {
  /**
   * 是否激活状态
   */
  active?: boolean;
  /**
   * 内容class
   */
  contentClass?: string;
}

const props = withDefaults(defineProps<Props>(), {
  active: false,
});
const emit = defineEmits(['change']);

const isActive = ref(props.active);

const change = () => {
  isActive.value = !isActive.value;
  emit('change', isActive.value);
};

defineExpose({
  isActive,
});
</script>
<template>
  <div class="bg-white rounded-lg shadow-sm flex flex-col gap-4">
    <div
      class="w-full flex p-6 rounded-t-lg"
      :class="isActive ? 'border-l-4 border-blue-500 bg-slate-200' : 'bg-white'"
      @click="change"
      >
      <div class="flex-1">
        <slot name="header"></slot>
      </div>
      <div class="ant-collapse-expand-icon" @click="change">
        <span
          role="img"
          aria-label="right"
          class="anticon anticon-right ant-collapse-arrow"
          :style="{ transform: isActive ? 'rotate(90deg)' : '' }"
          >
          <svg focusable="false" data-icon="right" width="1em" height="1em" fill="currentColor" aria-hidden="true" viewBox="64 64 896 896">
            <path d="M765.7 486.8L314.9 134.7A7.97 7.97 0 00302 141v77.3c0 4.9 2.3 9.6 6.1 12.6l360 281.1-360 281.1c-3.9 3-6.1 7.7-6.1 12.6V883c0 6.7 7.7 10.4 12.9 6.3l450.8-352.1a31.96 31.96 0 000-50.4z"></path>
          </svg>
        </span>
      </div>
    </div>
    <div :class="cn('px-6 pb-6 pt-2', contentClass)" v-show="isActive">
      <slot></slot>
    </div>
  </div>
</template>
<style lang='less' scoped>

</style>
