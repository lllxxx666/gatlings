import type { Recordable, UserInfo } from '@vben/types';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences, updatePreferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';
import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';

import { getAccessCodesApi, getUserInfoApi, loginApi, logoutApi } from '#/api';
import { $t } from '#/locales';
import { md5EncryptPassword } from '#/utils/crypto';
import { platformTextMap } from '#/enums';
import dayjs from 'dayjs';
import PluginMessage from '#/api/PluginMessage';

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const router = useRouter();
  /**
   * 是否为主账户
   */
  const isMainAccount = ref(false);
  /**
   * 过期时间
   */
  const expireTime = ref('');

  const loginLoading = ref(false);

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    params: Recordable<any>,
    loginError: (error: any) => void,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    let userInfo: null | UserInfo = null;
    try {
      loginLoading.value = true;
      const client_platform = parseInt(params.client_platform);
      params.password = md5EncryptPassword(params.password);
      params.client_platform = client_platform;

      let res;
      try {
        res = await loginApi(params);
      } catch (error) {
        loginError(error);
        return;
      }
      const { token: accessToken } = res;

      // 如果成功获取到 accessToken
      if (accessToken) {
        accessStore.setAccessToken(accessToken);

        // 获取用户信息并存储到 accessStore 中
        const [fetchUserInfoResult, accessCodes] = await Promise.all([
          fetchUserInfo(),
          getAccessCodesApi(),
        ]);

        // @ts-ignore
        userInfo = fetchUserInfoResult ?? {};
        let role = getExRole(userInfo);
        (accessCodes as string[]).push(role);
        // @ts-ignore
        userInfo.roles = accessCodes;
        // @ts-ignore
        const platformText = platformTextMap[client_platform];
        const oldPlatformText = preferences.app.name.replace(
          /--.+版/,
          '',
        );
        updatePreferences({
          app: { name: `${oldPlatformText}--${platformText}版` },
        });

        userStore.setUserInfo(userInfo);
        accessStore.setAccessCodes(accessCodes);
        accessStore.setPlatform(client_platform);

        sendAccessMessage();

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else {
          onSuccess
            ? await onSuccess?.()
            : await router.push(
                userInfo?.homePath || preferences.app.defaultHomePath,
              );
        }

        if (userInfo?.realName) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.realName}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }
  function getExRole(userInfo: any) {
    let roles = {
      institution: 'Institution',
      merchant: 'Merchant',
    };
    if (userInfo.platform === 1) return roles.institution;
    else return roles.merchant;
  }

  async function logout(redirect: boolean = true) {
    try {
      await logoutApi();
    } catch {
      // 不做任何处理
    }
    resetAllStores();
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  async function fetchUserInfo() {
    let userInfo: null | UserInfo = null;
    try {
      userInfo = await getUserInfoApi();
      userStore.setUserInfo(userInfo);
      setIsMainAccount(userInfo.parent_id === 0);
      setExpireTime(userInfo?.expire_time);
    } catch (error: any) {
      // 获取用户信息失败
      // Failed to get user information
      if (error.code && error.code === 402) activateAccount();
      else if (error.code && error.code === 401) {
        // 401:为用户不存在，当前的触发是由于数据库掉线； 未来可能的触发原因会是登录的账号被删除/改为不可以...
        logout();
      }
    }

    return userInfo;
  }

  /**
   * 激活账户
   */
  function activateAccount() {
    const noticeExpired = new CustomEvent('notice-expired', {
      detail: {
        isExpired: true,
      },
    });
    window.dispatchEvent(noticeExpired);
  }

  function setIsMainAccount(isMain: boolean) {
    isMainAccount.value = isMain;
  }
  function setExpireTime(expire_time: string | number) {
    expireTime.value = dayjs(expire_time).format('YYYY-MM-DD');
  }

// 向插件后台发送消息
  function sendAccessMessage() {
    const params = {
      accessCodes: accessStore.accessCodes,
      accessToken: accessStore.accessToken,
      platform: accessStore.platform,
    };
    const pm = new PluginMessage('setLocalStorage', params, {
      once: true,
    });
    pm.send();
  }
  function $reset() {
    loginLoading.value = false;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    logout,
    isMainAccount,
    expireTime
  };
});
