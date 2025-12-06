<script lang='ts' setup>
import CollapsePanel from './CollapsePanel.vue';
import { Space } from 'ant-design-vue';
defineProps<{
  title: string;
  index: number;
}>();
</script>
<template>
  <CollapsePanel :key="index">
    <template #header>
      <Space>
        <div class="step-circle">{{index}}</div>
        <span>{{title}}</span>
      </Space>
    </template>
     <slot></slot>
  </CollapsePanel>
</template>
