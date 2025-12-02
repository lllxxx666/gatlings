<script lang='ts' setup>
import { Page, useVbenModal  } from '@vben/common-ui';
import { Button, Card, message, Spin } from 'ant-design-vue';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { createReusableTemplate } from '@vueuse/core'
import { storeToRefs } from 'pinia';
import { useUserStore } from '@vben/stores';
import { computed, ref, watch } from 'vue';
import * as api from '#/api/core/user';
import AccountModal from './modal.vue';
import type { ActivationPlane, SubAccount } from './types';
import dayjs from 'dayjs';

const userStore = useUserStore();
const {
  userInfo,
} = storeToRefs(userStore);

const isLoading = ref(false);
const baseData = ref<{ label: string; value: string; }[]>([]);
const isMainAccount = ref(true);
const sub_accountList = ref<SubAccount[]>([]);
const activationData = ref<ActivationPlane>({} as ActivationPlane);
const sub_account_num = computed(() => sub_accountList.value.length)

const [DefineTemplate, ReuseTemplate] = createReusableTemplate()

const [AccountTable, tableApi] = useVbenVxeGrid({
  gridOptions: {
    columns: [
      { title: '序号', type: 'seq', width: 50 },
      {
        field: 'id',
        title: 'ID',
        width: 80,
      },
      {
        field: 'account',
        title: '子账号',
      },
      {
        field: 'platform',
        title: '平台',
        formatter({cellValue}: {cellValue: number}) {
          return cellValue === 0 ? '商家' :  '机构'
        }
      },
      // {
      //   field: 'invite_code',
      //   title: '激活码',
      // },
      {
        field: 'last_ip',
        title: 'last_ip',
      },
      {
        field: 'created_at',
        title: '创建时间',
        width: 200,
        formatter({cellValue}: {cellValue: string}) {
          return dayjs(cellValue).format('YYYY-MM-DD');
        }
      },
      {
        field: 'expire_time',
        title: '过期时间',
        width: 200,
        formatter({cellValue}: {cellValue: any}) {
          return dayjs.unix(cellValue).format('YYYY-MM-DD hh:mm:ss');
        }
      },
      {
        field: 'status',
        title: '状态',
        width: 100,
        cellRender: {
          name: 'CellSwitch',
          props: {
            disabled: 'disabled',
          }
        },
      },
      {
        field: 'ops',
        title: '操作',
        width: 100,
        fixed: 'right',
        slots: {
          default: 'ops'
        },
      }
    ],
    pagerConfig: {
      enabled: false,
    },
    rowConfig: {
      keyField: 'id',
    },
    proxyConfig:{
      autoLoad: true,
      ajax: {
        query: async () => {
          const {sub_accounts} = await api.getUserInfoApi();
          sub_accountList.value = sub_accounts;
          return sub_accounts;
        },
      },
    },
  },
});

const [Modal, modalApi] = useVbenModal({
  connectedComponent: AccountModal,
  async onOpenChange(isOpen) {
    if(!isOpen) {
      isLoading.value = true;
      const data = modalApi.getData();
      try {
        await api.bindSubAccountApi(data);

        message.success('绑定成功');
        tableApi.query();
      } catch (error) {
        console.log(error);
      }

      isLoading.value = false;
    }
  },
})
const unbindAccount = async(row: any) => {
  isLoading.value = true;
  try {
    await api.unbindSubAccountApi(row.id);
    message.success(`账号${row.account}解绑成功成功`);

    tableApi.query();
  } catch (error) {
    console.log(error);
  }
  isLoading.value = false;
}
watch(() => userInfo.value,
  (val) => {
    if(!val) return;
    activationData.value = val.activation_plan;
    isMainAccount.value = val.parent_id === 0;
    const expire_time = dayjs(val.expire_time).format('YYYY-MM-DD');
    if (isMainAccount.value ) {
      baseData.value = [
        {label:'主账号',value: val.account},
        {label:'账号到期时间',value: expire_time},
      ];
      sub_accountList.value = val.sub_accounts;
    }else {
      baseData.value = [
        {label:'当前账号',value: val.account},
        {label:'账号到期时间',value: val.expire_time},
      ]
      sub_accountList.value = [];
    }
  },
  {
    immediate: true
  }
)

</script>
<template>
  <Page
    autoContentHeight
    contentClass="py-4 px-10 flex flex-col justify-start gap-4 overflow-y-auto">

  <DefineTemplate v-slot="{ data }">
    <div class="flex items-center gap-2">
      <span class="text-lx font-semibold">{{data.label}} :</span>
      <span class="">{{data.value}}</span>
    </div>
  </DefineTemplate>
  <Modal />
      <div class="flex items-center gap-2 text-lg font-bold">
        <h1>账号信息</h1>
        <span class="size-5 icon-[mdi--account-circle-outline] text-[#006be6]" />
      </div>
      <Card>
        <div class="w-full p-6 flex flex-col gap-y-2">
          <template v-for="value in baseData">
            <ReuseTemplate :data="value"></ReuseTemplate>
          </template>
        </div>
      </Card >

    <Spin :spinning="isLoading">
      <AccountTable v-if="isMainAccount">
        <template #toolbar-actions>
          <div class="flex w-full justify-between">
            <span class="ml-2 text-2lx font-semibold">子账号 {{sub_account_num}}/{{ activationData.max_account }}</span>
            <Button type="primary" @click=modalApi.open();>添加子账号</Button>
          </div>
        </template>
        <template #ops="{row}">
          <div class="flex w-full justify-between">
            <Button type="text" @click=unbindAccount(row) class="text-[#006be6]">解绑账号</Button>
          </div>
        </template>
      </AccountTable>
    </Spin>
  </Page>
</template>
<style lang='less' scoped>

</style>
