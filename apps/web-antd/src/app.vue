<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

import { useAntdDesignTokens } from '@vben/hooks';
import { preferences, usePreferences } from '@vben/preferences';

import { App, ConfigProvider, theme } from 'ant-design-vue';
import ActivationPlan from '#/components/ActivationPlan/index.vue';

import { antdLocale } from '#/locales';
import { useModal } from '#/adapter/modal';

defineOptions({ name: 'App' });

const { isDark } = usePreferences();
const { tokens } = useAntdDesignTokens();

const tokenTheme = computed(() => {
  const algorithm = isDark.value
    ? [theme.darkAlgorithm]
    : [theme.defaultAlgorithm];

  // antd 紧凑模式算法
  if (preferences.app.compact) {
    algorithm.push(theme.compactAlgorithm);
  }

  return {
    algorithm,
    token: tokens,
  };
});

const allowDisplay = ref(true);
const [ActivateModal, activateModalApi] = useModal({
  connectedComponent: ActivationPlan,
  onOpenChange(isOpen) {
    if (!isOpen) {
      allowDisplay.value = true;
    }
  },
})

const handleAccountExpired = () => {
  allowDisplay.value = false;
  activateModalApi.open();
};
onMounted(() => {
  window.addEventListener('notice-expired', handleAccountExpired);
});
onBeforeUnmount(() => {
  window.removeEventListener('notice-expired', handleAccountExpired);

});
</script>

<template>
  <ConfigProvider :locale="antdLocale" :theme="tokenTheme">
    <App>
      <ActivateModal />
      <RouterView v-show="allowDisplay" />
    </App>
  </ConfigProvider>
</template>
