<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { Recordable } from '@vben/types';

import { computed, h, ref } from 'vue';

import { AuthenticationRegister, z } from '@vben/common-ui';

import AgreementModal from '#/components/AgreementModal/index.vue';

import { $t } from '@vben/locales';
import { message } from 'ant-design-vue';
import { PLATFORM_OPTIONS } from './constant';
import { sendCode, register } from '#/api/core/user';
import { useThrottleFn } from '@vueuse/core'
import { useModal } from '#/adapter/modal';
import { useRouter } from 'vue-router';

defineOptions({ name: 'Register' });

const loading = ref(false);
const router = useRouter();

const [Modal, modalApi] = useModal({
  connectedComponent: AgreementModal,
});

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

const formSchema = computed((): VbenFormSchema[] => {
  return [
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
        passwordStrength: true,
        placeholder: $t('authentication.password'),
      },
      fieldName: 'password',
      label: $t('authentication.password'),
      renderComponentContent() {
        return {
          strengthText: () => $t('authentication.passwordStrength'),
        };
      },
      rules: z.string()
        .min(8, { message: "密码长度不能少于8个字符" })
        .refine((password) => /[a-zA-Z]/.test(password), {
          message: "密码必须包含至少一个字母（大小写均可）",
        })
        .refine((password) => /\d/.test(password), {
          message: "密码必须包含至少一个数字",
        })
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('authentication.confirmPassword'),
      },
      dependencies: {
        rules(values) {
          const { password } = values;
          return z
            .string({ required_error: $t('authentication.passwordTip') })
            .min(1, { message: $t('authentication.passwordTip') })
            .refine((value) => value === password, {
              message: $t('authentication.confirmPasswordTip'),
            });
        },
        triggerFields: ['password'],
      },
      fieldName: 'confirmPassword',
      label: $t('authentication.confirmPassword'),
    },
    {
      label: $t('authentication.inviteCode'),
      component: 'VbenInput',
      componentProps: {
        placeholder: $t('authentication.inviteCode'),
      },
      fieldName: 'invite_code',
    },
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
      label: $t('authentication.code'),
      component: 'VbenPinInput',
      componentProps: ({account}) => ({
        opt: true,
        type: 'string',
        codeLength: 6,
        createText: (countdown: number) => {
          const text =
            countdown > 0
              ? $t('authentication.sendText', [countdown])
              : $t('authentication.sendCode');
          return text;
        },
        handleSendCode: async () => {
          await sendCode({email: account});
        },
        // onSendError(err: any) {
        //   debugger;
        // }
      }),
      fieldName: 'code',
      rules: 'required',
    },
    {
      component: 'VbenCheckbox',
      fieldName: 'agreePolicy',
      renderComponentContent: () => ({
        default: () =>
          h('span', [
            $t('authentication.agree'),
            h(
              'a',
              {
                class: 'vben-link ml-1 ',
                href: '',
                onClick: (e) => {
                  e.preventDefault();
                  openUserAgreement();
                  return true;
                }
              },
              `${$t('authentication.privacyPolicy')}`,
            ),
            h(
              'span',
              {
                class: 'mx-1',
              },
              '&',
            ),
            h(
              'a',
              {
                class: 'vben-link ml-1 ',
                href: '',
                onClick: (e) => {
                  e.preventDefault();
                  openPrivacyAgreement();
                  return true;
                }
              },
              `${$t('authentication.userAgreement')}`,
            ),
          ]),
      }),
      rules: z.boolean().refine((value) => !!value, {
        message: $t('authentication.agreeTip'),
      }),
    },
  ];
});
function goToLogin() {
  router.push('/auth/login');
}
const handleSubmit = useThrottleFn(async (value: Recordable<any>)=> {
  loading.value = true;
  const { agreePolicy, ...params } = value;
  try {
    const res = await register(params);
    goToLogin();
    message.success(res.msg ?? '账户注册成功');
  }
  catch (error: any) {
    console.error(error);
  }
  finally {
    loading.value = false;
  }
},1000)

</script>

<template>
  <div>
    <AuthenticationRegister
      :form-schema="formSchema"
      :loading="loading"
      @submit="handleSubmit"
    />
    <Modal />
  </div>
</template>
