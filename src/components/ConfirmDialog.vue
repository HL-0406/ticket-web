<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="420px"
    :close-on-click-modal="false"
    append-to-body
    @closed="emit('closed')"
  >
    <div class="confirm-body">
      <el-icon v-if="showIcon" class="confirm-icon" :class="iconType">
        <component :is="iconComponent" />
      </el-icon>
      <div>
        <div class="confirm-title">{{ message }}</div>
        <div v-if="description" class="confirm-desc">{{ description }}</div>
      </div>
    </div>
    <template #footer>
      <el-button @click="visible = false">{{ cancelText }}</el-button>
      <el-button :type="type" :loading="loading" @click="emit('confirm')">
        {{ confirmText }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { QuestionFilled, WarningFilled, InfoFilled } from '@element-plus/icons-vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '提示' },
  message: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, default: 'primary' },
  /** 'warning' | 'info' | 'none' */
  icon: { type: String, default: 'warning' },
  confirmText: { type: String, default: '确定' },
  cancelText: { type: String, default: '取消' },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'confirm', 'closed'])

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const showIcon = computed(() => props.icon !== 'none')
const iconType = computed(() =>
  props.icon === 'warning' ? 'is-warning' : props.icon === 'info' ? 'is-info' : 'is-question'
)
const iconComponent = computed(() =>
  props.icon === 'warning' ? WarningFilled : props.icon === 'info' ? InfoFilled : QuestionFilled
)
</script>

<style scoped>
.confirm-body {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.confirm-icon {
  font-size: 22px;
  margin-top: 2px;
  flex-shrink: 0;
}
.confirm-icon.is-warning {
  color: var(--el-color-warning);
}
.confirm-icon.is-info {
  color: var(--el-color-info);
}
.confirm-icon.is-question {
  color: var(--el-color-primary);
}
.confirm-title {
  font-size: 15px;
  color: #303133;
  font-weight: 500;
}
.confirm-desc {
  margin-top: 6px;
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
}
</style>