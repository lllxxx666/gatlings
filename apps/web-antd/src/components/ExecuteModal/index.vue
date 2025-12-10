<script lang='ts' setup>
import { Button, message, Spin } from 'ant-design-vue';
import { useModal } from '#/adapter/modal';
import { computed, ref, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core'
import EchoExecution from '#/components/EchoExecution/index.vue';
import TargetInvitation from '#/api/PluginMessage/modules/invitation';
import TargetInbox from '#/api/PluginMessage/modules/inbox';
import { sleep } from '@vben/utils';
import { TargetCollectJoy } from '#/api/PluginMessage/modules/collect-joy';

const taskStatus = ref('pending');
const isLoading = ref<boolean>(false);
const _isEnd = computed(() => taskStatus.value === 'success' || taskStatus.value === 'error');
type TaskType = 'invitation' | 'inbox'| 'collectJoy';


const _taskType = ref<TaskType>('invitation');
const titleObj = {
  invitation: '邀约任务',
  inbox: '私信任务',
  collectJoy: '达人数据收集任务'
}

const [Modal, modalApi] = useModal({
  class: 'w-2/5 relative max-h-[80vh]',
  onOpenChange(isOpen) {
    if (!isOpen) {
      taskStatus.value = 'pending';
    } else {
      isLoading.value = true;
      const { taskType } = modalApi.getData();
      _taskType.value = taskType || 'invitation';
      modalApi.setState({
        title: titleObj[_taskType.value]
      });
    }
  },
  onBeforeClose() {
    const { status } = modalApi.getData();
    sleep(500).then(() => {
      taskStatus.value = status;
    });
    return _isEnd.value;
  },
})
const stopTask = useDebounceFn(() => {
  // todo: 执行停止任务
  switch (_taskType.value) {
    case 'invitation':
      TargetInvitation.stopTask(() => {
        message.info('任务正在停止');
        isLoading.value = false;
        taskStatus.value = 'success';
      });
      break;
    case 'inbox':
      TargetInbox.stopTask(() => {
        message.info('任务正在停止');
        taskStatus.value = 'success';
      })
      break;
    case 'collectJoy':
      TargetCollectJoy.stopTask(() => {
        message.info('任务正在停止');
        taskStatus.value = 'success';
      })
      break;
    default:
      break;
  }
}, 500);

const handleTaskEnd = (data: any) => {
  message.success('任务执行结束');
  if( _taskType.value === 'collectJoy') {
    const { creator_detail } = data;
    modalApi.setData({
      creator_detail
    })
  }
  isLoading.value = false;
  taskStatus.value = 'success';
};
const handleUpdataError = () => {
  message.error('任务执行出错');
  isLoading.value = false;
  taskStatus.value = 'error';
};
watch(() => taskStatus.value, (val) => {
  if (val === 'success' || val === 'error') {
    isLoading.value = false;
  }
});
</script>
<template>
  <Modal>
    <template #description>
      <template v-if="taskStatus === 'success'">
        <span>执行成功</span>
      </template>
      <template v-else-if="taskStatus === 'error'">
        <span>执行失败</span>
      </template>
      <template v-else>
      <Spin :spinning="isLoading">
        <span>执行中...</span>
      </Spin>
      </template>
    </template>
      <div class="px-6 py-2">
        <template v-if="_taskType === 'collectJoy'">
          <slot name="execute-progress"></slot>
        </template>
        <template v-else>
          <EchoExecution
            :taskType="_taskType"
            @end-update-record="handleTaskEnd"
            @on-error="handleUpdataError"
          />
        </template>
      </div>
    <template #footer>
      <div class="flex justify-end gap-x-2">
        <Button  @click="modalApi.close" :disabled="!_isEnd" v-if="_isEnd">关闭</Button>
        <Button type="primary" @click="stopTask" v-if="!_isEnd">手动停止</Button>
      </div>
    </template>
  </Modal>
</template>
