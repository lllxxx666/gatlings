<script lang='ts' setup>
import { Page, useVbenModal  } from '@vben/common-ui';
import { SvgBatchIcon  } from '@vben/icons';
import { Button, Checkbox, message, Input, notification, Upload } from 'ant-design-vue';
import { SCollapsePanel } from '#/components/Collapse/index';
import StatusCard from '#/components/StatusCard/index.vue';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import { useVbenForm } from '#/adapter/form';
import { onMounted, ref } from 'vue';
import { useBaseFormSchema, useColumns1, useOpFormSchema } from '../data';
import { useVbenVxeGrid, type OnActionClickParams } from '#/adapter/vxe-table';
import { isEmpty, isString } from '@vben/utils';
import * as api from '#/api/template';
import { TargetInbox } from '#/api/PluginMessage/modules/inbox';
import { useDebounceFn } from '@vueuse/core';
import decryptAES from '#/api/decryptAES';
import { useAccessStore } from '@vben/stores';
import handleImageUpload from '#/utils/images/blob';
import { asyncMapSerial } from '#/utils/asyncHandler';

const accessStore = useAccessStore();
const isInstitution = ref(false);
const isSaving = ref(false);

onMounted(() => {
  const codes = accessStore.accessCodes;

  if (codes.includes('Institution')) {
    isInstitution.value = true;
  }else {
    isInstitution.value = false;
  }
});

const [Modal, modalApi] = useVbenModal({
  title: '私信任务',
  connectedComponent: ExecuteModal,
});

const panelCenterText = ref('信息缺少，请立即补充');
const handlePanelChange = (isOpen: boolean) => {
  if (!isOpen) {
    const data = inboxGridApi.grid.getFullData();
    if (data.length === 0) {
      panelCenterText.value = '信息缺少，请立即补充';
    }else {
    panelCenterText.value = '';
    }
  } else {
    panelCenterText.value = '';
  }
};


const isSaveTemplate = ref(false);
const templateName = ref('');

const validateInboxGrid = async() => {
  let flag = true;
  await inboxGridApi.grid.validate(true,(params: any) => {
    // 优先校验店铺名称
    if (params?.shopName && params.shopName.length > 0) {
      const list = params.shopName;
      const rowIndex = list[0].rowIndex + 1;
      message.warn(`第${rowIndex}行,对标店铺名称不可为空`);
      flag = false;
      return;
    }
    // 其次校验私信内容不能全部为空
    if (params?.productName && params.productName.length > 0) {
      const list = params.productName;
      const rowIndex = list[0].rowIndex + 1;

      message.warn(`第${rowIndex}行,产品名称、文字、图片不能同时为空`);
      flag = false;
    }
  });
  return flag;
};
const saveTemplate = async() => {
  isSaving.value = true;
  if (!isSaveTemplate.value) return;
  if (!templateName.value) {
    notification.warn({
      message: '请先输入模板名称',
    });
    return;
  }
  let data;
  const flag = await validateInboxGrid()
  if (flag)
    data = inboxGridApi.grid.getFullData();
  else
    return;

  if (data.length === 0) {
    message.warn('请添加信息');
    return;
  }
  try {
    const content = JSON.stringify(data);
    await api.create({
      type: 1,
      name: templateName.value,
      content,
    })
    message.success('保存成功');
  } catch (error) {
    message.error('保存失败');
  }

  isSaving.value = false;
};
const addIInfo = () => {
  const data =  inboxGridApi.grid.getFullData();
  if (data.length >= 5) {
    message.warn('最多添加5条信息');
    return;
  }
  inboxGridApi.grid.insertAt({
    id: Math.random(),
  },-1);
};

// 处理图片上传并转换为base64
const handleBeforeUpload = (row: any) => (file: File) => {
  // 检查文件类型是否为图片
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.warn('只能上传图片文件!');
    return false;
  }

  // 检查文件大小（2MB）
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.warn('图片大小不能超过2MB!');
    return false;
  }

  // 转换为base64
  const reader = new FileReader();
  reader.onload = (e) => {
    row.content = e.target?.result as string;
  };
  reader.readAsDataURL(file);

  return false; // 阻止自动上传
};
function onActionClickI(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      inboxGridApi.grid.remove(e.row);
      break;
    }
  }
}
const getBenchmarkShopData = async () => {
  const flag = await validateInboxGrid()
  if (!flag)  return;
  const dataSource = inboxGridApi.grid.getFullData();
  const handlerImage = async(data: any) => {
    // 如果已经是base64图片 则不需要处理
    if (isString(data) && data.startsWith('data:image')) {
      return data;
    }
    const tempBase64 = await handleImageUpload(data,);
    return tempBase64;
  };
  const handler = async(item: any) => {

    const tempBase64 = await handlerImage(item.contentImage);

    const message_type = [
      {
        content: item.contentText,
        type: 'text',
      },
      {
        content: null,
        type: 'image',
      },
      {
        content: item.productName,
        type: 'goods',
        productSelectType: 'name'
      }
    ];

    if (tempBase64) {
      message_type[1]!!.content = tempBase64;
    }
    return {
      shopName: item.shopName,
      minGMV: item.minGMV,
      message_type
    };
  }
  const result = await asyncMapSerial(dataSource, handler);
  debugger;
  return result;
};
const getMessageData = async () => {
  const data = await getBenchmarkShopData();
  if (!data) return;

  // 验证数据是否存在
  if (data.length === 0) {
    message.warn('请先创建私信');
    return null;
  }

  return data;
};
const getAndValidateFormData = async () => {
  const formData = await opFormApi.getValues();

  // 如果启用了过滤，则需要验证过滤间隔
  if (formData.hasFilter && isEmpty(formData.filter_day)) {
    message.warn('过滤间隔不能为空');
    return null;
  }

  return formData;
};
const buildFinalParams = (messageData: any[], formData: any) => {
  const send_message = {
    need_send_num: formData.need_send_num,
    filter_day: formData.filter_day,
    message_type: messageData,
    is_benchmark_shop: true,
  };

  return {
    send_message,
  };
};
const handleActionParams = async() => {
   try {
    // 1. 获取并验证消息数据
    const messageData = await getMessageData();
    if (!messageData) return;

    // 2. 获取并验证表单配置
    const formData = await getAndValidateFormData();
    if (!formData) return;

    // 4. 构造最终参数
    return buildFinalParams(messageData, formData);
  } catch (error) {
    // 错误已在各子函数中处理
    return null;
  }
};
const handleNextStep = useDebounceFn(async() => {

  const params = await handleActionParams();
  if (!params) return;

  const token = decryptAES(accessStore.accessToken);
  const mergedParams = Object.assign({}, params, {
    account_token: token
  });

  const pm = new TargetInbox(mergedParams);
  modalApi.setData({taskType: 'inbox', taskStatus: 'pending'}).open();
  pm.startTask();


}, 1000);

const [InboxGrid, inboxGridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns1(onActionClickI),
    editRules: {
      shopName: [
        {
          required: true,
        },
      ],
      productName: [
        {
          validator: async({row}: any) => {
            return new Promise((resolve, reject) => {
              if (isEmpty(row.productName) && isEmpty(row.contentText) && isEmpty(row.contentImage)){
                reject(new Error('请填写商品名称或内容或图片'));
              }
              resolve(true);
            });
          },
        }
      ]
    },
    minHeight: 300,
    pagerConfig: {
      enabled: false,
    },
    cellConfig: {
      height: 80
    },
    editConfig: {
      enabled: true,
      trigger: 'click',
      mode: 'cell',
    },
  },
});
const [BaseForm, _baseFormApi] = useVbenForm({
  commonConfig: {
    colon:true,
  },
  layout: 'inline',
  schema: useBaseFormSchema(),
  showDefaultActions: false,
});

const [OpForm, opFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-[200px]',
    },
    colon:true,
  },
  layout: 'horizontal',
  schema: useOpFormSchema(true),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
});

</script>
<template>
  <Page
    autoContentHeight
    contentClass="py-4 px-10 flex flex-col justify-start gap-4 overflow-y-auto"
    footerClass="bg-slate-200"
  >
    <Modal />
    <div class="flex items-center gap-2 text-lg font-bold">
      <h1>对标私信</h1>
      <SvgBatchIcon class="size-5" />
    </div>

    <StatusCard />

    <BaseForm />

    <div class="flex flex-col gap-4">
      <SCollapsePanel :index="1" :title="'创建私信'" @change="handlePanelChange">
        <div class="w-full flex min-h-[200px]">
          <InboxGrid class="w-full" >
            <template #toolbar-tools>
              <Button type="primary" @click="addIInfo">新增信息</Button>
            </template>
            <template #contentImage="{row}">
              <Upload
                name="file"
                accept="image/*"
                list-type="picture"
                :maxCount="1"
                class="upload-list-inline flex items-center gap-x-4"
                :before-upload="handleBeforeUpload(row)"
                @preview="() => {}"
              >
                <div class="flex gap-x-1">
                  <Button class="flex items-center gap-x-2">
                    <span class="size-4 icon-[mdi--tray-upload]"></span>
                    上传图片
                  </Button>
                </div>
              </Upload>
            </template>

            <template #footer>
              <div class="w-full flex justify-end items-center gap-x-4 text-sm">
                <span>
                  <Checkbox v-model:checked="isSaveTemplate" />
                  快速存为私信模板
                </span>
                <Input class="w-[180px]" v-model:value="templateName" placeholder="请输入模板名称" />
                <Button type="primary" @click="saveTemplate" :loading="isSaving">保存</Button>
              </div>
            </template>
          </InboxGrid>
        </div>
      </SCollapsePanel>
      <SCollapsePanel :index="2" :title="'设置发送模式'">
        <OpForm />
      </SCollapsePanel>
    </div>
    <template #footer>
    <div class="ops-panel">
        <Button type="primary" @click="handleNextStep">下一步： &ensp;提交任务</Button>
    </div>
    </template>
  </Page>

</template>
<style lang='less' scoped>
.ops-panel {
  width: 100%;
  display: flex;
  justify-content: end;
  &>button {
    padding: 0 2rem;
  }
}
.dot-list {
  list-style-type: disc;
  padding-left: 1rem;
}

.dot-list li {
  margin: 0.5rem 0;
  color: #00000099;
}
</style>
