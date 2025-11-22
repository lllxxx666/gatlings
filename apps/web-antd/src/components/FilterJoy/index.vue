<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { useFilterFormSchema, useFormSchema } from './data';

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

const [FilterForm, filterFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    colon:true,
  },
  layout: 'vertical',
  schema: useFilterFormSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-3',
});
defineExpose({
  formApi,
  filterFormApi,
});
</script>
<template>
  <Form >
     <template #filter_params>
        <div class="w-full min-h-[302px]">
          <FilterForm />
        </div>
      </template>
  </Form>
</template>
