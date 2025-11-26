<script lang='ts' setup>
import { Progress } from 'ant-design-vue';
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';

const emit = defineEmits(['endUpdateRecord', 'updateRecord', 'onError']);
const props =  defineProps({
  total: Number,
});

type ResultInfo = {
  total: number;
  fail: number;
  success: number;
};
type ProgressInfo = {
  percent: number;
  successData: {
    percent: number, strokeColor?: string 
  }
  status: 'active' | 'success' | 'exception';
};
const data = ref<ResultInfo>({
  total: props.total || 100,
  fail: 0,
  success: 0
});
const progressInfo = reactive<ProgressInfo>({
  percent: 0,
  successData: {
    percent: 0,
    strokeColor: '#52c41a'
  },
  status: 'active'
});

const handleUpdateRecord = (event: CustomEvent) => { 
  const { content, isEnd, status } = event.detail;
  if (status === 'error') {
    emit('onError', event.detail);
    return;
  }

  const contentData = content.text;
  
  const {creator_detail, ...rest } = contentData;
  Object.assign(data.value, rest);
  // @ts-ignore
  progressInfo.successData.percent = (rest.success / rest.total).toFixed(2) * 100;
  if (isEnd) {
    progressInfo.status = 'success';
    emit('endUpdateRecord', {status: 'success'});
    removeListener();
  }
};

const resetData = () => {
  Object.assign(data.value, {
    total: 0,
    fail: 0,
    success: 0
  });
  progressInfo.percent = 0;
  progressInfo.successData.percent = 0;
  progressInfo.status = 'active';
};
const addListener = () => {
   window.addEventListener('update-collectjoy-record', handleUpdateRecord as EventListener);
}
const removeListener = () => {
  window.removeEventListener('update-collectjoy-record', handleUpdateRecord as EventListener);
}
// 在组件挂载时添加事件监听器
onMounted(() => {
  addListener();
});

// 在组件卸载前移除事件监听器
onBeforeUnmount(() => {
  resetData();
  removeListener();
});
</script>
<template>
<div class="w-full flex flex-col justify-center gap-y-4 px-6">
  <Progress 
    :percent="progressInfo.percent" 
    :success="progressInfo.successData"
    :status="progressInfo.status" />
  <div class="w-full grid grid-cols-3 px-10">
    <div class="flex flex-col gap-y-2 items-center">
      <span class="">{{ data.total }}</span>
      <span class="text-xs">总计数据</span>
    </div>
    <div class="flex flex-col gap-y-2 items-center">
      <span class="">{{ data.success }}</span>
      <span class="text-xs">成功数量</span>
    </div>
    <div class="flex flex-col gap-y-2 items-center">
      <span class="">{{ data.fail }}</span>
      <span class="text-xs">失败数量</span>
    </div>
  </div>
</div>
</template>
