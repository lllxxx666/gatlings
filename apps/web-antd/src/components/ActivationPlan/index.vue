<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { useVbenModal } from '@vben/common-ui';
import * as api from '#/api/core/user';
import { message } from 'ant-design-vue';

const [Modal, modalApi] = useVbenModal({
  title: '激活卡密',
  fullscreenButton: false,
  async onConfirm() {
    const data = await formApi.submitForm();
    try {
      await api.activateApi(data)

      message.success('激活成功');
      modalApi.close();
    }
    catch (error) {
      console.log(error);
    }
  }
});

 const [Form, formApi] = useVbenForm({
  commonConfig: {
    colon: true,
    labelWidth: 40,
  },
  schema: [
    {
      fieldName: 'code',
      label: '卡密',
      component: 'VbenInput',
      componentProps: {
        placeholder: '请输入卡密'
      }
    }
  ],
  showDefaultActions: false,
});
defineExpose({
  modalApi
});
</script>
<template>
<Modal>
  <Form />
</Modal>
</template>
<style lang='less' scoped>

</style>
