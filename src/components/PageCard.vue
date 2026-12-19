<template>
  <el-card :class="'page-card' + (bordered ? '' : ' page-card--bordered-never')" :shadow="bordered ? '' : 'never'">
    <template v-if="$slots.header || title" #header>
      <div class="card-header">
        <span class="card-title">{{ title }}</span>
        <div class="card-actions">
          <slot name="header" />
        </div>
      </div>
    </template>
    <slot />
    <slot name="footer" />
  </el-card>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' },
  bordered: { type: Boolean, default: true },
})
</script>

<style scoped>
.page-card {
  border-radius: 8px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.card-title {
  font-size: 1rem;
  font-weight: 500;
  color: #303133;
}
.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
