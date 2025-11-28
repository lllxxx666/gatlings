<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';

import { computed, markRaw } from 'vue';

import { AuthenticationLogin, SliderCaptcha, useVbenModal, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import AgreementModal from '#/components/AgreementModal/index.vue';
import ActivationPlan from '#/components/ActivationPlan/index.vue';

import { useAuthStore } from '#/store';
import { PLATFORM_OPTIONS } from './constant';
import { useModal } from '#/adapter/modal';

defineOptions({ name: 'Login' });

const authStore = useAuthStore();


const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      component: 'VbenSelect',
      componentProps: {
        options: PLATFORM_OPTIONS,
        placeholder: $t('authentication.selectAccount'),
      },
      fieldName: 'client_platform',
      label: $t('authentication.selectAccount'),
      rules: z
        .string()
        .min(1, { message: $t('authentication.selectAccount') })
        .optional()
        .default('0'),
    },
    {
      component: 'InputEmail',
      componentProps: {
        placeholder: $t('authentication.usernameTip'),
      },
      fieldName: 'account',
      label: $t('authentication.username'),
      rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('authentication.password'),
      },
      fieldName: 'password',
      label: $t('authentication.password'),
      rules: z.string().min(1, { message: $t('authentication.passwordTip') }),
    },
    {
      component: markRaw(SliderCaptcha),
      fieldName: 'captcha',
      rules: z.boolean().refine((value) => value, {
        message: $t('authentication.verifyRequiredTip'),
      }),
    },
  ];
});
const [Modal, modalApi] = useVbenModal({
  connectedComponent: AgreementModal,
});

const [AccountModal, { open: openModal }] = useModal({
  connectedComponent: ActivationPlan,
});

const handleSubmit = (params: any) => {
  authStore.authLogin(params, (error:any) => {
      if (error.code && error.code === 402) {
        // todo: 激活
        openModal();
      }
  });
};


const openUserAgreement = ()=>{
  modalApi.setState({
    title: $t('authentication.userAgreement'),
  }).setData({
    type: 'User',
  }).open()
}
const openPrivacyAgreement = ()=>{
  modalApi.setState({
    title: $t('authentication.privacyPolicy'),
  }).setData({
    type: 'Privacy',
  }).open()
}
</script>

<template>
  <AuthenticationLogin
    subTitle="欢迎使用达人加特林"
    :form-schema="formSchema"
    :showThirdPartyLogin="false"
    :showQrcodeLogin="false"
    :showCodeLogin="false"
    :loading="authStore.loginLoading"
    @submit="handleSubmit"
  >
  <AccountModal />
  <template #agreement>
    <Modal />
    <div class="flex gap-x-2 text-xs">
      <span class="text-[#00000066] font-thin">登录代表您已阅读并同意</span>
      <a class="text-[#0062D1] cursor-pointer active:text-[#3300a1]" @click="openUserAgreement">用户协议</a>
      <a class="text-[#0062D1] cursor-pointer active:text-[#3300a1]" @click="openPrivacyAgreement">隐私协议</a>
    </div>
  </template>
  </AuthenticationLogin>
</template>
