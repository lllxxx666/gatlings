<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { useFormSchema } from './data';

const [Form, formApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-[200px]',
    },
    colon:true,
  },
  layout: 'horizontal',
  schema: useFormSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
});

defineExpose({
  formApi
});
</script>
<template>
  <Form />
</template>
