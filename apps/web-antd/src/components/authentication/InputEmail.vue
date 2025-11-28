<script lang='ts' setup>
import SelectEmailSuffix from './SelectEmailSuffix.vue';
import { Input } from 'ant-design-vue';
import { emailSuffixList } from '#/enums/email-suffix';
import { computed, ref } from 'vue';
import { cn } from '@vben-core/shared/utils';

defineProps({
  value: {
    type: String,
    default: '',
  },
});
const emit =  defineEmits(['update:value']);
const email = ref('');
const emailSuffix = ref('');
function handleChange() {
  emit('update:value', email.value + emailSuffix.value);
}
</script>
<template>
<div :class="cn('w-full flex gap-x-2', $attrs.class as string)">
  <Input
    v-model:value="email"
    placeholder="请输入邮箱"
    @change="handleChange"
    class="flex-1 h-10 rounded-none"
  />

  <SelectEmailSuffix
    v-model:value="emailSuffix"
    :options="emailSuffixList"
    @change="handleChange"
  />
</div>
</template>
