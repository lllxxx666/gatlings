<script setup lang='ts'>
import { useVbenForm } from '#/adapter/form';
import { useModal } from '#/adapter/modal';
import { ref } from 'vue';
import { InputNumber } from 'ant-design-vue';

const _isAds = ref(false);

const [Modal, modalApi] = useModal({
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
    <Form >
       <template #target_commission="slotProps">
          <InputNumber v-bind="slotProps" 
            :keyboard="false" :controls="false" :precision="2"
            :min="1" :max="80" addon-after="%"
            placeholder="1.00 - 80.00" />
      </template>
    </Form>
  </Modal>
</template>
<style scoped></style>
