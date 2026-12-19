<template>
  <div class="ticket-detail">
    <el-page-header @back="$router.back()" :title="'返回工单列表'">
      <template #content>
        <span v-if="!loading">工单 #{{ id }}</span>
        <el-skeleton v-else :rows="2" animated />
      </template>
    </el-page-header>

    <el-card v-if="ticket" class="detail-card">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="状态">
          <el-tag :type="statusType(ticket.status)" size="small">
            {{ statusLabel(ticket.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="标题" :span="2">{{ ticket.title }}</el-descriptions-item>
        <el-descriptions-item label="优先级">{{ ticket.priority }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ ticket.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">
          <div class="desc">{{ ticket.description || '无' }}</div>
        </el-descriptions-item>
      </el-descriptions>

      <!-- 状态操作：待处理(1)可"开始处理"，处理中(2)可"标记完成" -->
      <div class="detail-actions" v-if="ticket">
        <el-button
          v-if="ticket.status === 1"
          type="primary"
          size="small"
          :loading="actionLoading"
          @click="changeStatus(2)"
        >
          开始处理
        </el-button>
        <el-button
          v-if="ticket.status === 2"
          type="success"
          size="small"
          :loading="actionLoading"
          @click="changeStatus(3)"
        >
          标记完成
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getTicket, updateTicketStatus } from '@/api/ticket'

const route = useRoute()
const id = route.params.id
const loading = ref(true)
const actionLoading = ref(false)
const ticket = ref(null)

// 状态映射：1=待处理(info)，2=处理中(warning)，3=已完成(success)
const STATUS_TYPES = { 1: 'info', 2: 'warning', 3: 'success' }
const STATUS_LABELS = { 1: '待处理', 2: '处理中', 3: '已完成' }
function statusType(s) {
  return STATUS_TYPES[s] || 'info'
}
function statusLabel(s) {
  return STATUS_LABELS[s] || '未知'
}

async function changeStatus(status) {
  actionLoading.value = true
  try {
    await updateTicketStatus(id, status)
    ElMessage.success('状态更新成功')
    const { data } = await getTicket(id)
    ticket.value = data || null
  } catch {
    ElMessage.error('状态更新失败')
  } finally {
    actionLoading.value = false
  }
}

onMounted(async () => {
  try {
    const { data } = await getTicket(id)
    ticket.value = data || null
  } catch {
    ElMessage.error('加载工单失败')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.detail-card {
  margin-top: 16px;
}
.detail-actions {
  margin-top: 16px;
  display: flex;
  gap: 8px;
}
.desc {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
