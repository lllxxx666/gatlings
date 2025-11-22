<template>
  <Modal class="w-[800px]">
    <div class="agreement-content-wrapper" v-html="content"></div>
  </Modal>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { userAgreement, privacyPolicy } from './agreement-content'
import { useVbenModal } from '@vben/common-ui'

const content = ref(null)

const [Modal,modalApi] = useVbenModal({
  centered: true,
  closeOnClickModal: false,
  fullscreenButton: false,
  onConfirm() {
    modalApi.close()
  },
  onOpenChange(isOpen) {
    if(isOpen) {
      const {type} = modalApi.getData();
      // @ts-ignore
      content.value = type === 'User' ? userAgreement : privacyPolicy
    }
  }
})

</script>
<style scoped>
.agreement-content-wrapper {
  line-height: 1.3;
  letter-spacing: 0.1px;
}
</style>
