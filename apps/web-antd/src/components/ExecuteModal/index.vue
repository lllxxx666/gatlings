<script lang='ts' setup>
import { Button, message, Spin } from 'ant-design-vue';
import { useModal } from '#/adapter/modal';
import { ref } from 'vue';
import { useDebounceFn } from '@vueuse/core'
import EchoExecution from '#/components/EchoExecution/index.vue';
import TargetInvitation from '#/api/PluginMessage/modules/invitation';
import TargetInbox from '#/api/PluginMessage/modules/inbox';

const taskStatus = ref('pending');
const isLoading = ref<boolean>(false);
const _isEnd = ref(false);
type TaskType = 'invitation' | 'inbox';

const _taskType = ref<TaskType>('invitation');

const [Modal, modalApi] = useModal({
  title: _taskType.value  === 'invitation' ? '邀约任务' : '私信任务',
  class: 'w-2/5 relative max-h-[80vh]',
  onOpenChange(isOpen) {
    if (!isOpen) {
      taskStatus.value = 'pending';
    } else {
      debugger;
      isLoading.value = true;
      const { taskType } = modalApi.getData();
      _taskType.value = taskType || 'invitation';
    }
  },
  onBeforeClose() {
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
        _isEnd.value = true;
      });
      break;
    case 'inbox':
      TargetInbox.stopTask(() => {
        message.info('任务正在停止');
        _isEnd.value = true;
      })
      break;
    default:
      break;
  }
}, 500);

const handleTaskEnd = () => {
  message.error('任务执行结束');
  isLoading.value = false;
  _isEnd.value = true;
  taskStatus.value = 'success';
};
const handleUpdataError = () => {
  message.error('任务执行出错');
  isLoading.value = false;
  _isEnd.value = true;
  taskStatus.value = 'error';
};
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
        <span>执行中...</span>
      </template>
    </template>
    <Spin :spinning="isLoading">
      <div class="px-6 py-2">
        <EchoExecution :taskType="_taskType"  @end-update-record="handleTaskEnd"
         @on-error="handleUpdataError" />
      </div>
    </Spin>
    <template #footer>
      <div class="flex justify-end gap-x-2">
        <Button  @click="modalApi.close" :disabled="!_isEnd">关闭</Button>
        <Button type="primary" @click="stopTask">手动停止</Button>
      </div>
    </template>
  </Modal>
</template>
