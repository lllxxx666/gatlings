<script lang='ts' setup>
import { Page, useVbenModal } from '@vben/common-ui';
import { SvgBatchIcon } from '@vben/icons';
import { Button, Checkbox, message, Input, notification } from 'ant-design-vue';
import { SCollapsePanel } from '#/components/Collapse/index';
import StatusCard from '#/components/StatusCard/index.vue';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import { useVbenForm } from '#/adapter/form';
import { ref } from 'vue';
import {  useBaseFormSchema } from '../data';
import * as api from '#/api/template';
import { useDebounceFn } from '@vueuse/core';
import { useAccessStore } from '@vben/stores';
import decryptAES from '#/api/decryptAES';
import {TargetInvitation} from '#/api/PluginMessage/modules/invitation';
import CommonSteps from '../modules/common-steps.vue';
import { useVbenVxeGrid, type OnActionClickParams } from '#/adapter/vxe-table';

const commonStepsRef = ref<InstanceType<typeof CommonSteps> | null>(null);

const accessStore = useAccessStore();

const [DoingModal, modalApi] = useVbenModal({
  connectedComponent: ExecuteModal
});

const isSaveTemplate = ref(false);
const templateName = ref('');

function onActionClick(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      shopTableApi.grid.remove(e.row);
      break;
    }
  }
}
const validateShopGrid = async() => {
  let flag = true;
  await shopTableApi.grid.validate(true,(params: any) => {
    // 优先校验店铺名称
    if (params?.shopName && params.shopName.length > 0) {
      const list = params.shopName;
      const rowIndex = list[0].rowIndex + 1;
      message.warn(`第${rowIndex}行,对标店铺名称不可为空`);
      flag = false;
      return;
    }
    // 其次校验私信内容不能全部为空
    if (params?.minGMV && params.minGMV.length > 0) {
      const list = params.minGMV;
      const rowIndex = list[0].rowIndex + 1;

      message.warn(`第${rowIndex}行,最小GMV不可为空`);
      flag = false;
    }
  });
  return flag;
}
const [ShopTable, shopTableApi] = useVbenVxeGrid({
  gridOptions: {
    columns: [
      { title: '序号', type: 'seq', width: 50 },
      {
        title: '对标店铺名称',
        field: 'shopName',
        editRender: {
          name: 'VxeInput',
          placeholder: '请输入对标店铺名称',
        },
      },
      {
        title: '最小GMV',
        field: 'minGMV',
        editRender: {
          name: 'VxeInput',
          placeholder: '请输入',
          props: {
            type: 'number',
            min: 0,
          },
        },
      },
      {
        align: 'center',
        cellRender: {
          attrs: {
            onClick: onActionClick,
          },
          options: ['delete'],
          name: 'CellOperation',
        },
        field: 'operation',
        fixed: 'right',
        title: '操作',
        width: 160,
      },
    ],
    editRules: {
      shopName: [
        {
          required: true,
          message: '对标店铺名称不能为空',
        },
      ],
      minGMV: [
        {
          required: true,
          message: '最小GMV不能为空',
        }
      ]
    },
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    editConfig: {
      enabled: true,
      trigger: 'click',
      mode: 'cell',
    },
  },
})

// todo: 延迟实现-等待数据结构稳定
const onTemplateChange = async (value: number) => {
  // // todo: 获取模板数据并应用

  // const res  = await api.detail(value);
  // const { content } = res;
  // const { product_list, free_sample_rule:freeSample, ...rest} = JSON.parse(content);
  // // product_list.forEach((item: any) => {
  // //   goodTableApi.grid.insertAt(item, -1);
  // // });
  // rest.deadline = dayjs(rest.deadline);
  // rest.email = rest.contacts_info[0].value;
  // rest.phone = rest.contacts_info[1].value;
  // Object.assign(formState.value, rest);
  // Object.assign(free_sample_rule, freeSample);
}
const [BaseForm, _baseFormApi] = useVbenForm({
  commonConfig: {
    colon:true,
  },
  layout: 'inline',
  schema: useBaseFormSchema(onTemplateChange),
  showDefaultActions: false,
});

const saveTemplate = async (data: any) => {
  if (!isSaveTemplate.value) return;
  if (!templateName.value) {
    notification.warn({
      message: '请先输入模板名称',
    });
    return;
  }

  try {
    await api.create({
      type: 2,
      name: templateName.value,
      content: JSON.stringify(data),
    })
    message.success('保存成功');
  } catch (error) {
    message.error('保存失败');
  }
};
const addShop = () => {
  shopTableApi.grid.insertAt({
    shopName: '',
  }, -1);
};

const handleActionParams = async() => {
  // todo: 增加对标店铺参数
  const invitation_group = await commonStepsRef.value?.handleSubmit();
  const flag = await validateShopGrid();
  if (!flag) return;
  const shopData =  shopTableApi.grid.getFullData();

  return {
    invitation_group,
    send_message: {
      is_benchmark_shop: true,
    },
    shopData
  }
}

const handleNextStep = useDebounceFn(async() => {
  try {
    // TODO: 脚本接入√
    const templateData = await handleActionParams();
    if (!templateData) return;

    await saveTemplate(templateData); // 快速存为邀约模板

    const token = decryptAES(accessStore.accessToken);
    const mergedParams = Object.assign({}, templateData, {
     account_token: token
    });

    const pm = new TargetInvitation(mergedParams, {once: false, autoCancel: false});
    modalApi.setData({taskStatus: 'pending'}).open()
    pm.startTask();


  } catch (error) {
    return;
  }
}, 1000);

</script>
<template>
  <Page
    autoContentHeight
    contentClass="py-4 px-10 flex flex-col justify-start gap-4 overflow-y-auto"
    footerClass="bg-slate-200"
  >
    <DoingModal />
    <div class="flex items-center gap-2 text-lg font-bold">
      <h1>批量邀约</h1>
      <SvgBatchIcon class="size-5" />
    </div>

    <StatusCard />

    <BaseForm />

    <CommonSteps ref="commonStepsRef" >
      <SCollapsePanel :index="4" :title="'添加对标店铺'">
        <ShopTable >
            <template #toolbar-tools>
              <Button type="primary" @click="addShop">新增信息</Button>
            </template>
        </ShopTable>
      </SCollapsePanel>
    </CommonSteps>

    <template #footer>
    <div class="ops-panel px-8">
        <div class="flex gap-x-4">
          <span class="flex items-center">
            <Checkbox v-model:checked="isSaveTemplate"/>
            <span class="ml-2 text-nowrap">快速存为邀约模板</span>
          </span>
          <Input v-model:value="templateName" placeholder="请输入模板名称" />
        </div>
        <Button type="primary" @click="handleNextStep">下一步： &ensp;提交任务</Button>
    </div>
    </template>
  </Page>

</template>
<style lang='less' scoped>
.ops-panel {
  width: 100%;
  display: flex;
  justify-content: space-between;
  &>button {
    padding: 0 2rem;
  }
}

.ant-picker {
  width: 100%;
}
</style>
