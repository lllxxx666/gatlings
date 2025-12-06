<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { Recordable } from '@vben/types';

import { computed, ref } from 'vue';

import { AuthenticationForgetPassword, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { sendCode, postResetPassApi } from '#/api/core/user';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { md5EncryptPassword } from '#/utils/crypto';

defineOptions({ name: 'ForgetPassword' });

const loading = ref(false);
const router = useRouter();

const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      component: 'InputEmail',
      componentProps: {
        placeholder: 'example@example.com',
      },
      fieldName: 'account',
      label: $t('authentication.email'),
      rules: z
        .string()
        .min(1, { message: $t('authentication.emailTip') })
        .email($t('authentication.emailValidErrorTip')),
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
      }),
      fieldName: 'code',
      rules: 'required',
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
  ];
});

function goToLogin() {
  router.push('/auth/login');
}
async function handleSubmit(value: Recordable<any>) {
  const password = md5EncryptPassword(value.password);
  const params = {
    account: value.account,
    code: value.code,
    password,
  };
  try {
    await postResetPassApi(params);
    message.success($t('authentication.resetPasswordSuccess'));
    goToLogin();
  } catch (error) {
    console.warn('忘记密码失败', error);
  }
}
</script>

<template>
  <AuthenticationForgetPassword
    :form-schema="formSchema"
    :loading="loading"
    @submit="handleSubmit"
    sub-title="输入您的电子邮件，我们将向您发送重置密码的验证码"
    submit-button-text="重置密码"
  />
</template>
