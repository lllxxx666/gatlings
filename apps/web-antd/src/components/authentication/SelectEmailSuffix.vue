<script lang='ts' setup>
import type { SelectProps } from 'ant-design-vue';
import { Select } from 'ant-design-vue';
import type { SelectValue } from 'ant-design-vue/es/select';
import { ref } from 'vue';
import { cn } from '@vben-core/shared/utils';

const props =  defineProps<{
  options: { value: string; label: string }[];
  value: string;
}>();

const emit = defineEmits(['update:value']);

const _value = ref(props.value);
const selectProps: SelectProps= {
  placeholder: '请选择',
  defaultValue: '@qq.com',
  options: props.options,
}
const handleChange = (value: SelectValue, _option: any) => {
  _value.value = value as string;
  emit('update:value', value);
};
</script>
<template>
  <Select
    class="rounded-none"
    :class="cn('min-w-40',$attrs.class as string)"
    v-model="_value"
    v-bind="selectProps"
    @change="handleChange"
    size="large"
  />
</template>
