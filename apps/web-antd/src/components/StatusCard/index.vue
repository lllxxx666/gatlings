<script lang='ts' setup>
import { storeToRefs } from 'pinia';
import { Button, Divider, message } from 'ant-design-vue';
import { useModal } from '#/adapter/modal';
import StoreAgreement from '#/components/business/StoreAgreement/index.vue';

import { useShopStore } from '#/store';
import { useVbenForm } from '#/adapter/form';
import { AmericaArea, AsiaArea, EuropeArea, Intercontinental } from '#/enums/area';
import { $t } from '#/locales';
import PluginMessage from '#/api/PluginMessage';
import { registerTkApi } from '#/api/core/user';
import { computed, onMounted, ref } from 'vue';
import { useAccessStore, useUserStore } from '@vben/stores';
import { isEmpty } from '@vben/utils';
const shopStore = useShopStore();
const accessStore = useAccessStore();
const { shopInfo, status, isFirstLogin} = storeToRefs(shopStore);

const userStore = useUserStore();
const loginUrl = ref('');
const tk_accountInfo = ref();
const modalTitle = computed(() => {
  return isFirstLogin.value ? '登录店铺' : '切换店铺';
});

const is_Institution = computed(() => accessStore.accessCodes.includes('Institution'));

const pm =  new PluginMessage('getAccountInfo',{},
  {
    once: true,
    timeout: 5000,
    timeoutCallback: () => {
      modalApi.setState({ loading: false });
    }
  }
);

const afterLogin = (data: any) => {
  tk_accountInfo.value = data;

  // @ts-ignore
  const { tk_assoc } =  userStore.userInfo;
  if(isEmpty(tk_assoc)) {
    agreementModalApi.open();
  }else {
    const { binding_seller_id } = tk_accountInfo.value;
    // 为未来的情况预留
    // (tk_assoc as any[])
    //   .filter(item => item.shop_code === shop_code)
    //   .indexOf(binding_seller_id) === -1 &&  agreementModalApi.open();
    (tk_assoc as any[])
      .indexOf(binding_seller_id) === -1 &&  agreementModalApi.open();
  }
};

const [Modal, modalApi] = useModal({
  // @ts-ignore
  title: modalTitle,
  fullscreenButton: false,
  async onConfirm() {
    const { area, type } = await formApi.submitForm();

    if (is_Institution.value) {
      if(!type){
        message.error('请先选择');
        return;
      }
    }
    else {
      if (!area) {
        message.error('请先选择');
        return;
      }
    }
    modalApi.setState({ loading: true });
    pm.send();
    pm.receive( (_,data) => {

      const { region } = data;
      if(is_Institution.value && type !== (data.partner_biz_role_info.company_region + '')) {
        message.error('登录的账号与选中区域不一致，请重新选择');
      }
      if (!is_Institution.value && region!== area) {
        message.error('登录的账号与选中区域不一致，请重新选择');
        loginUrl.value = shopStore.getLoginUrl(area);
      }
      else {
        message.success('登录成功');

        shopStore.setAllInfo(data);
        if (isFirstLogin.value) {
          shopStore.loginSuccess();
        }
        modalApi.close();
      }
      afterLogin(data);

      modalApi.setState({ loading: false });

    }, (_error) => {
      message.error('登录失败，请检查当前浏览器是否存在登录着TikTok的页面');
      modalApi.setState({ loading: false });
    });
  }
});

const areaOptions0 = Object.entries(Intercontinental).map(([key, value]) => ({
  label: $t(`area.intercontinental.${key}`),
  value: value,
}));
const _areaOptions0 = Object.entries(Intercontinental).map(([key, _value]) => ({
  label: $t(`area.intercontinental.${key}`),
  value: key,
}));
const areaOptions1 = {
  America: AmericaArea,
  Asia: AsiaArea,
  Europe: EuropeArea,
} as any;
const areaOptions = _areaOptions0.map(item => ({
  label: item.label,
  options: Object.entries(areaOptions1[item.value]).map(([key, value]) => ({
      label: $t(`area.${(item.value).toLocaleLowerCase()}Area.${key}`),
      value: value,
    })),
}));
const [Form, formApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      // class: 'w-[200px]',
    },
    colon:true,
  },
  layout: 'horizontal',
  schema: [
    {
      fieldName: 'mode',
      label: '模式',
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '店铺模式',
            value: false,
          },
          {
            label: 'TAP模式',
            value: true,
          },
        ],
        optionType: 'button',
      },
      defaultValue: is_Institution.value,
      hide: true,
    },
    {
      fieldName: 'area',
      label: '区域',
      component: 'Select',
      componentProps: {
        options: areaOptions,
        class: 'w-[240px]',
      },
      dependencies: {
        show: (values) => !values.mode,
        triggerFields: ['mode'],
      }
    },
    {
      fieldName: 'type',
      label: '类型',
      component: 'RadioGroup',
      componentProps: {
        options: areaOptions0,
        class: 'w-full',
      },
      dependencies: {
        show: (values) => values.mode,
        triggerFields: ['mode'],
      }
    },
  ],
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
});
const handleSwitch = () => {
  if (isFirstLogin.value) {
    modalApi.setState({ showCancelButton: false }).open();
  }
  else {
    modalApi.setState({ showCancelButton: true }).open();
  }
};

const [AgreementModal, agreementModalApi] = useModal({
  title: '店铺协议',
  connectedComponent: StoreAgreement,
  async onConfirm() {
    agreementModalApi.lock();
    const { binding_seller_id, shop_code, shop_info } = tk_accountInfo.value;
    const data = {
      binding_seller_id,
      shop_code,
      shop_info
    };
    await registerTkApi(data);
    // 手动更新userInfo
    let d  = userStore.userInfo ?? {tk_assoc: []};
    if (isEmpty(d.tk_assoc)) {
      d.tk_assoc = [];
    }
    // @ts-ignore
    d.tk_assoc.push(binding_seller_id);
    // @ts-ignore
    userStore.setUserInfo(d);
    agreementModalApi.close();
  }
});
onMounted(() => {
  if (isFirstLogin.value) {
    modalApi.open();
  }
});
</script>
<template>
  <div class="bg-white px-6 py-4 rounded-lg shadow-sm flex items-center gap-4 text-[#00000099]">

    <div class="flex items-center gap-1">
      <span class="icon-[mdi--shop-outline] w-6 h-6"></span>
      <span class="mr-1">店铺</span>
      <span class="text-[#000000CC]">{{ shopInfo?.shop_name }}</span>
    </div>

    <Divider type="vertical" />

    <div class="flex items-center gap-1">
      <span class="icon-[mdi--location-on-outline] w-6 h-6"></span>
      <span>站点</span>
      <span class="text-[#000000CC]">{{ shopInfo?.region }}</span>
    </div>

    <Divider type="vertical" />

    <div class="flex items-center gap-1">
      <span class="icon-[mdi--dns-outline] w-6 h-6"></span>
      <span class="mr-2">状态</span>
      <span :class="['w-2 h-2 rounded-full', status ? 'bg-green-500' : 'bg-red-500']"></span>
      <span class="text-[#000000CC]">{{status ? '已登录' : '未登录'}}</span>
    </div>

    <Button class="ml-2" type="primary" @click="handleSwitch">{{modalTitle}}</Button>
  </div>
  <Modal >
    <Form />
    <div class="w-full flex flex-col px-6 gap-y-4" v-if="loginUrl">
      <div class="text-xs font-medium">登录的账号与选中区域不一致，请重新选择</div>
      <a v-if="false" class="text-[#0062D1] cursor-pointer active:text-[#3300a1]"
        :href="loginUrl" target="_blank">
        点击跳转登录
      </a>
    </div>
  </Modal>
  <AgreementModal />
</template>
<style lang='less' scoped>

</style>
