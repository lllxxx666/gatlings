<template>
  <Modal class="w-[800px]">
    <div class="agreement-content-wrapper" v-html="shopAuthAgreement"></div>
  </Modal>
</template>
<script setup lang="ts">
import { shopAuthAgreement } from './agreement-content';
import { useModal } from '#/adapter/modal';

const [Modal, _modalApi] = useModal({
  title: '店铺协议',
});

</script>
<style scoped>
.agreement-content-wrapper {
  line-height: 1.3;
  letter-spacing: 0.1px;
}
</style>
