import { defineStore } from 'pinia';
import { ref } from 'vue';

const login_url = import.meta.env.VITE_TK_SELLER_URL + '/account/login';
const action_path = '/affiliate-cmp/creator?market=100';

export const useShopStore = defineStore(
  'shop',
  () => {
    const isFirstLogin = ref(true);
    const loginLoading = ref(false);
    const shop_name = ref();
    const status = ref(false); // seller_account_status
    const allInfo = ref();
    const shopInfo = ref(); // 店铺信息
    const shopsInfo = ref(); // 店铺信息 数组
    // const accountType = ref(0); // 后期做是否为主账号
    const userType = ref(0); // 0: 商家 1: 机构
    const queryParams = ref({
      platform_name: 'seller',
      user_language: 'zh-CN',
      aid: '6566',
      app_name: 'i18n_ecom_alliance',
      device_id: 0,
      device_platform: 'web',
      cookie_enabled: true,
      screen_width: 1920,
      screen_height: 1080,
      browser_language: 'zh-CN',
      browser_platform: 'Win32',
      browser_name: 'Mozilla',
      browser_version:
        '5.0+(Windows+NT+10.0;+Win64;+x64)+AppleWebKit/537.36+(KHTML,+like+Gecko)+Chrome/142.0.0.0+Safari/537.36+Edg/142.0.0.0',
      browser_online: true,
      timezone_name: 'Asia/Shanghai',
      oec_seller_id: 7496179439303297628,
      shop_region: 'US',
    });

    const setUserType = (type: number) => {
      userType.value = type;
    };

    const setAllInfo = (info: any) => {
      allInfo.value = info;
      const { shop_info, seller_account_status } = info;
      setShopsInfo(shop_info);
      // todo: 以后记得来改，这个是按之前商家登录后的信息结果处理的
      setShopInfo({
        binding_seller_id: info.binding_seller_id,
        region: info.region,
        seller_account_status: seller_account_status,
        shop_code: info.shop_code,
        shop_name: info.shop_name,
        timezone: info.timezone,
      });
      shop_name.value = info.shop_name;
      // status.value = seller_account_status;
      status.value = true;
    };

    const setShopInfo = (info: any) => {
      shopInfo.value = info;
    };
    const setShopsInfo = (list: any) => {
      shopsInfo.value = list;
    };
    const getLoginUrl = (area: string) => {
      const lowerCaseArea = area.toLowerCase();
      return login_url.replace('seller.', `seller.${lowerCaseArea}.`);
    };

    const getActionUrl = (area: string) => {
      const lowerCaseArea = area.toLowerCase();
      return `https://${lowerCaseArea}${action_path}`;
    };

    const getToken = () => {
      // const token = localStorage.getItem('token');
      // 测试功能
      const token =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJwbGF0Zm9ybSI6eyJwbGF0SUQiOiI3MjMxNzI1NTgxMDQwMjcxMzYyIiwiZG9tYWluTGlzdCI6WyJhZmZpbGlhdGUtaWQudG9rb3BlZGlhLmNvbSIsImFmZmlsaWF0ZS11cy50aWt0b2suY29tIiwiYWZmaWxpYXRlLnRpa3Rvay5jb20iLCJhZmZpbGlhdGUudGlrdG9rZ2xvYmFsc2hvcC5jb20iXSwidHJpZ2dlcktleUxpc3QiOlsidGVzdF96eSJdfSwiaWF0IjoxNzYyNDEyMTA5LCJleHAiOjE3NjI0MTkzMDl9.0rSs2T_-b-M68VmaiYlnlcN9C_9zBxGSgFsQRorL48k';
      return token;
    };

    function loginSuccess() {
      isFirstLogin.value = false;
      status.value = true;
    }
    function $reset() {
      loginLoading.value = false;
    }
    return {
      $reset,
      shop_name,
      shopInfo,
      status,
      queryParams,
      userType,
      getLoginUrl,
      getActionUrl,
      getToken,
      setUserType,
      setAllInfo,
      setShopsInfo,
      loginSuccess,
      isFirstLogin,
    };
  },
  {
    persist: {
      key: 'shop-store', // 存储的 key
      storage: sessionStorage, // 使用 sessionStorage
      pick: ['isFirstLogin'], // 只持久化这些数据
    },
  },
);
