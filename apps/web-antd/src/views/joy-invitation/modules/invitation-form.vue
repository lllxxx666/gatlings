<script lang='ts' setup>
import type { Rule } from 'ant-design-vue/es/form';
import dayjs, { Dayjs } from 'dayjs';
import { ref } from 'vue';
import {
  Divider, DatePicker,
  Form, FormItem,
  Input,InputGroup,
  Select, SelectOption,  Textarea,
  message,
  } from 'ant-design-vue';

const formRef = ref();
const formState = ref({
  name: '',
  deadline: '',
  email: '',
  phone: '',
  country_code: 'US#1',
  message: '',
  content_option: 3,
});
const rules: Record<string, Rule[]> = {
  name: [
    {
      required: true,
      message: '请输入邀约名称',
      trigger: ['change', 'blur']
    },
  ],
  deadline: [
    {
      required: true,
      message: '请选择截止时间',
      trigger: 'change'
    },
  ],
  email: [
    {
      required: true,
      message: '请输入邮箱地址',
      trigger: 'change'
    },
    {
      type: 'email',
      message: '这不是一个有效的邮箱',
      trigger: 'blur'
    }
  ],
  // todo: 手机号码校验，适配多国家
  phone: []
}
const formProps = {
  colon: true,
  model: formState.value,
  rules: rules,
}

const contentTypeOptions = [
  {
    label: '可购物视频',
    value: 1,
  },
  {
    label: '可购物直播',
    value: 2,
  },
  {
    label: '暂无偏好',
    value: 3,
  },
];
const disabledDate = (current: Dayjs) => {
  return current && current < dayjs().endOf('day');
};
// ------------------- 导出的方法 -------------------
const validate = async() => {
  await formRef.value.validate().then().catch(() => {
    message.warn('请完善创建邀约栏中的必填项');
  });
};
const getData = () => {
  let rawFormState = formState.value;
  // deadline: 对应的字段应该是end_time 但推测这个字段名是由于组件导致的，tk未来也许会更改
  // 建议后期加上字段映射，通过字段映射管理去解决我们的字段命名与tk官方不一致的问题
  const end_time = new Date(rawFormState.deadline).getTime().toString();
  const formData = {
    name: rawFormState.name,
    end_time,
    // 需要通过接口affiliate_connection_submodule_global_config动态获得配置，目前先写死
    contacts_info: [{
      field: 7,
      title: '',
      value: rawFormState.email,
    },{
      field: 46,
      title: '',
      value: rawFormState.phone,
      country_code: rawFormState.country_code,
    }],
    message: rawFormState.message,
    delivery_requirements: {content_option: rawFormState.content_option},
  };
  return formData;
}
defineExpose({
  validate,
  getData,
});
</script>
<template>
  <Form layout="vertical" v-bind="formProps" ref="formRef" class="px-20">
    <div class="w-full flex">
      <div class="w-1/2 flex flex-col">
        <span class="text-base">备注</span>
        <ul class="dot-list">
          <li>给此邀请取一个容易识别的名称（例如目的、事件等），达人看不到此名称。</li>
          <li>过期后，达人将无法接受邀请，也不再有资格获得此邀请中提供的佣金。</li>
        </ul>
      </div>

      <div class="w-1/2 flex flex-col">
        <FormItem label="邀约名称" required name="name">
          <Input v-model:value="formState.name" />
        </FormItem>
        <FormItem label="有效期截止至" required name="deadline">
          <DatePicker v-model:value="formState.deadline" :disabled-date="disabledDate" />
        </FormItem>
      </div>
    </div>
    <Divider />
    <div class="w-full flex">
        <div class="w-1/2 flex flex-col">
        <span class="text-base">联系方式</span>
        <ul class="dot-list">
          <li>分享你的联系方式，以便受邀达人可以通过该联系方式向你提问。</li>
        </ul>
      </div>
      <div class="w-1/2 flex flex-col">
        <FormItem label="邮箱" required name="email">
          <Input v-model:value="formState.email" />
        </FormItem>
        <FormItem label="电话">
          <InputGroup compact>
            <Select v-model:value="formState.country_code">
              <SelectOption value="US#1">US +1</SelectOption>
              <SelectOption value="CN#86">CN +86</SelectOption>
            </Select>
            <Input v-model:value="formState.phone" type="number" style="width: 80%;" />
          </InputGroup>
        </FormItem>
      </div>
    </div>
    <Divider />
      <div class="w-full flex">
        <div class="w-1/2 flex flex-col">
          <span class="text-base">消息</span>
          <ul class="dot-list">
            <li>发送消息进行自我介绍并分享一些关于你对合作感兴趣的原因。</li>
          </ul>
        </div>

      <div class="w-1/2 flex flex-col">
        <FormItem label="消息内容" >
          <Textarea v-model:value="formState.message" :rows="4" />
        </FormItem>
      </div>
      </div>
    <Divider />
    <div class="w-full flex">
      <div class="w-1/2 flex flex-col">
        <span class="text-base">偏好内容形式</span>
        <ul class="dot-list">
          <li>让达人知道你是否具有偏好可购物视频或直播。达人可以发布任何类型的内容以赚取定向计划佣金。</li>
        </ul>
      </div>

    <div class="w-1/2 flex flex-col">
      <FormItem label="内容形式" >
        <Select
          v-model:value="formState.content_option"
          :default-value="3"
          :options="contentTypeOptions"
          />
      </FormItem>
    </div>
    </div>
  </Form>
</template>
<style lang='less' scoped>
.ant-picker {
  width: 100%;
}
</style>
