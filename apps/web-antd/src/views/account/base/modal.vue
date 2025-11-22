<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { $t } from '#/locales';
import { useVbenModal } from '@vben/common-ui';
import { md5EncryptPassword } from '#/utils/crypto';

const [Modal, modalApi] = useVbenModal({
  title: '添加子账号',
  fullscreenButton: false,
  async onConfirm() {
    const formValue = await formApi.submitForm();
    const password = md5EncryptPassword(formValue.password);
    modalApi.setData({
      account: formValue.account,
      password,
    })
    modalApi.close();
  },
  async onOpenChange(isOpen) {
    if (isOpen) {
      formApi.resetForm();
    }
  },
});
const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  commonConfig: {
    colon: true,
    labelWidth: 40,
  },
  schema: [
    {
      fieldName: 'account',
      component: 'VbenInput',
      label: $t('authentication.username'),

    },
    {
      fieldName: 'password',
      component: 'VbenInput',
      label: $t('authentication.password'),
      componentProps: {
        type: 'password',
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
<style lang='less' scoped>

</style>
