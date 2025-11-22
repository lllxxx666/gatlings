<script lang="ts" setup>
import { computed } from 'vue';

import { AuthPageLayout } from '@vben/layouts';
import { preferences } from '@vben/preferences';

import { $t } from '#/locales';

const appName = computed(() => preferences.app.name);
const logo_url = new URL('../assets/logo.png', import.meta.url).href;

</script>

<template>
  <AuthPageLayout
    :app-name="appName"
    :logo="logo_url"
    :toolbarList="['language', 'theme']"
    :page-description="$t('page.auth.pageDesc')"
    :page-title="$t('page.auth.pageTitle')"
  >
    <!-- 自定义工具栏 -->
    <!-- <template #toolbar></template> -->
  </AuthPageLayout>
</template>
