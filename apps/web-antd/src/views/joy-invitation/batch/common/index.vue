<script lang='ts' setup>
import { Page, useVbenModal } from '@vben/common-ui';
import { SvgBatchIcon  } from '@vben/icons';
import { Button, Checkbox,  message,Input, notification,} from 'ant-design-vue';
import { SCollapsePanel } from '#/components/Collapse/index';
import StatusCard from '#/components/StatusCard/index.vue';
import OpForm from '#/components/business/OpForm/index.vue';
import FilterJoy from '#/components/business/FilterJoy/index.vue';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import { useVbenForm } from '#/adapter/form';
import { ref } from 'vue';
import { useBaseFormSchema } from '../data';
import * as api from '#/api/template';
import { useDebounceFn } from '@vueuse/core';
import { useAccessStore } from '@vben/stores';
import decryptAES from '#/api/decryptAES';
import {TargetInvitation} from '#/api/PluginMessage/modules/invitation';
import CommonSteps from '../modules/common-steps.vue';

const commonStepsRef = ref<InstanceType<typeof CommonSteps> | null>(null);


const filterJoyRef = ref<InstanceType<typeof FilterJoy> | null>(null);
const opFormRef = ref<InstanceType<typeof OpForm> | null>(null);

const accessStore = useAccessStore();

const [DoingModal, modalApi] = useVbenModal({
  connectedComponent: ExecuteModal
});

const isSaveTemplate = ref(false);
const templateName = ref('');

const onTemplateChange = async (value: number) => {
  // todo: 获取模板数据并应用

  // const res  = await api.detail(value);
  // const { content } = res;
  // const { product_list, free_sample_rule:freeSample, ...rest} = JSON.parse(content);
  // product_list.forEach((item: any) => {
  //   goodTableApi.grid.insertAt(item, -1);
  // });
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

const getSendMessageConfig = async () => {
  // @ts-ignore
  const { formApi } = opFormRef.value;
  const send_message = await formApi.getValues();

  if (!send_message.need_send_num) {
    message.warn('请先填写执行条数');
    throw new Error();
  }

  Object.assign(send_message, {
    is_benchmark_shop: false,
  });
  return send_message;
};
const getFilterParams = async () => {
  // @ts-ignore
  const { getFilterData } = filterJoyRef.value;
  return await getFilterData();
};
const handleActionParams = async() => {

  const invitation_group = await commonStepsRef.value?.handleSubmit();

  const send_message = await getSendMessageConfig();

  const filterParams = await getFilterParams();

  return {
    invitation_group,
    search_creator: {filter_params:filterParams, pagination: {"page": 0, "size": 12}, algorithm: 1},
    send_message,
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
      <SCollapsePanel :index="4" :title="'操作配置'">
        <OpForm ref="opFormRef"/>
      </SCollapsePanel>

      <SCollapsePanel :index="5" :title="'选择发送的达人'">
        <FilterJoy ref="filterJoyRef"/>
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
.message-sub {
  &::before {
    content: '';
    margin-right: 0.5rem;
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 4px;
    background-color: #ccc;
    border-radius: 50%;
  }
  position: relative;
  display: inline-block;

  padding-left: 1rem;
}
.dot-list {
  list-style-type: disc;
  padding-left: 1rem;
}

.dot-list li {
  margin: 0.5rem 0;
  color: #00000099;
}

.ant-picker {
  width: 100%;
}
</style>
