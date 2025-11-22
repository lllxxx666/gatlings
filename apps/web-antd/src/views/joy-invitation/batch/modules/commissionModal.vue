<script setup lang='ts'>
import { useVbenForm } from '#/adapter/form';
import { useVbenModal } from '@vben/common-ui';
import { ref } from 'vue';

const _isAds = ref(false);

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if(isOpen) {
      const { isAds } = modalApi.getData();
      _isAds.value = isAds;
    }
  },
  async onConfirm() {
    const data = await formApi.submitForm();
    modalApi.setData({...data, isAds: _isAds.value});
    modalApi.close();
  },
});
const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  schema: [
    {
      component: 'Input',
      fieldName: 'target_commission', // 也可能是open_commission
      label: '佣金率',
      labelWidth: 50,
      labelClass: 'justify-start',
      componentProps: {
        placeholder: '请输入佣金率',
        type: 'number',
        suffix: '%',
      },
    },
  ]
})
</script>
<template>
  <Modal>
    <Form />
  </Modal>
</template>
<style scoped></style>
