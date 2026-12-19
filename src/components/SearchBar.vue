<template>
  <div class="search-bar">
    <el-form :model="model" :inline="true" class="search-form" @submit.prevent="$emit('search')">
      <template v-for="field in fields" :key="field.prop">
        <el-form-item :label="field.label">
          <!-- 文本输入 -->
          <el-input
            v-if="field.type === 'input'"
            v-model="model[field.prop]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            clearable
            :style="{ width: field.width || '200px' }"
            @keyup.enter="$emit('search')"
          />
          <!-- 下拉 -->
          <el-select
            v-else-if="field.type === 'select'"
            v-model="model[field.prop]"
            :placeholder="field.placeholder || '请选择' + (field.label || '')"
            clearable
            :style="{ width: field.width || '160px' }"
          >
            <el-option
              v-for="opt in field.options"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <!-- 日期 -->
          <el-date-picker
            v-else-if="field.type === 'date'"
            v-model="model[field.prop]"
            :placeholder="field.placeholder || '请选择日期'"
            :type="field.dateType || 'daterange'"
            clearable
            style="width: 260px"
          />
          <!-- 默认插槽自定义 -->
          <slot :name="field.prop" :model="model" />
        </el-form-item>
      </template>
      <el-form-item>
        <el-button type="primary" @click="$emit('search')">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-form-item>
    </el-form>
    <div class="search-actions" v-if="$slots.actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'

const props = defineProps({
  fields: { type: Array, required: true },
  initial: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['search'])

// 构造响应式 model，字段名 -> 默认值
const defaults = {}
for (const f of props.fields) {
  defaults[f.prop] = props.initial?.[f.prop] ?? ''
}
const model = reactive({ ...defaults })

function reset() {
  for (const f of props.fields) {
    model[f.prop] = defaults[f.prop]
  }
  emit('search')
}

defineExpose({ model })
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.search-form {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  row-gap: 8px;
}
.search-form :deep(.el-form-item) {
  margin-right: 16px;
  margin-bottom: 0;
}
.search-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>