<template>
  <div class="ticket-list">
    <!-- 查询区：左侧搜索表单，右侧"新增"操作 -->
    <PageCard class="query-card" bordered>
      <SearchBar
        ref="searchBarRef"
        :fields="fields"
        @search="doSearch"
      >
        <template #actions>
          <el-button type="primary" @click="showCreate = true">
            <el-icon><Plus /></el-icon>
            新增
          </el-button>
        </template>
      </SearchBar>
    </PageCard>

    <!-- 表格 + 分页 -->
    <PageCard class="table-card" bordered>
      <ProTable
        :data="tickets"
        :loading="loading"
        :columns="columns"
        :total="total"
        :page="page"
        :page-size="pageSize"
        :extra-table-props="{ stripe: true }"
        show-selection
        show-index
        @selection-change="onSelectionChange"
        @page-change="onPageChange"
        @size-change="onSizeChange"
      >
        <template #status="{ row }">
          <el-tag :type="statusType(row.status)" size="small">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
        <template #action="{ row }">
          <el-button
            size="small"
            link
            type="primary"
            @click="router.push(`/tickets/${row.id}`)"
          >
            查看
          </el-button>
        </template>
      </ProTable>
    </PageCard>

    <!-- 新增工单对话框 -->
    <ProDialog
      v-model="showCreate"
      title="新增工单"
      width="520px"
      :loading="creating"
      @confirm="submitCreate"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入工单标题" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="form.priority" placeholder="请选择优先级">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入工单描述"
          />
        </el-form-item>
      </el-form>
    </ProDialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getTickets, createTicket } from '@/api/ticket'
import { PageCard, SearchBar, ProTable, ProDialog } from '@/components'

const router = useRouter()

// ── 查询区字段配置（传给 SearchBar） ──
const fields = [
  { label: '标题关键字', prop: 'title', type: 'input', width: '200px' },
  {
    label: '状态',
    prop: 'status',
    type: 'select',
    width: '140px',
    options: [
      { label: '全部', value: '' },
      { label: '待处理', value: 1 },
      { label: '处理中', value: 2 },
      { label: '已完成', value: 3 },
    ],
  },
]

// ── 表格列配置（传给 ProTable） ──
// status / action 列用插槽名渲染，其余用 formatter 或默认渲染
const columns = [
  { prop: 'title', label: '标题', minWidth: '240' },
  { prop: 'status', label: '状态', width: '120', slot: 'status' },
  { prop: 'createTime', label: '创建时间', width: '180', showOverflowTooltip: false },
  { prop: 'action', label: '操作', width: '100', fixed: 'right', slot: 'action' },
]

// SearchBar 内部维护的响应式 model
const searchBarRef = ref(null)
const query = reactive({ title: '', status: '' })

// 后端分页状态
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const tickets = ref([])
const loading = ref(false)

// 状态映射：1=待处理(info)，2=处理中(warning)，3=已完成(success)
const STATUS_TYPES = { 1: 'info', 2: 'warning', 3: 'success' }
const STATUS_LABELS = { 1: '待处理', 2: '处理中', 3: '已完成' }
function statusType(s) {
  return STATUS_TYPES[s] || 'info'
}
function statusLabel(s) {
  return STATUS_LABELS[s] || '未知'
}

function doSearch() {
  const model = searchBarRef.value?.model
  query.title = model?.title ?? ''
  query.status = model?.status ?? ''
  page.value = 1
  fetchList()
}

function onSizeChange(size) {
  pageSize.value = size
  page.value = 1
  fetchList()
}

function onPageChange(p) {
  page.value = p
  fetchList()
}

// 多选
const selected = ref([])
function onSelectionChange(rows) {
  selected.value = rows
}

async function fetchList() {
  loading.value = true
  try {
    const { data } = await getTickets({
      page: page.value,
      size: pageSize.value,
      title: query.title.trim() || undefined,
      status: query.status === '' ? undefined : Number(query.status),
    })
    tickets.value = data?.records || []
    total.value = data?.total || 0
  } catch {
    tickets.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// ── 新增工单对话框 ──
const showCreate = ref(false)
const creating = ref(false)
const formRef = ref(null)

const form = reactive({ title: '', priority: 'medium', description: '' })
const rules = {
  title: [{ required: true, message: '请输入工单标题', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  description: [{ required: true, message: '请输入工单描述', trigger: 'blur' }],
}

function resetForm() {
  form.title = ''
  form.priority = 'medium'
  form.description = ''
  formRef.value?.clearValidate()
}

async function submitCreate() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    creating.value = true
    try {
      await createTicket({ ...form })
      ElMessage.success('工单创建成功')
      showCreate.value = false
      fetchList()
    } catch (err) {
      ElMessage.error(err.response?.data?.message || '创建失败')
    } finally {
      creating.value = false
    }
  })
}

onMounted(fetchList)
</script>

<style scoped>
.ticket-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.query-card :deep(.el-card__body) {
  padding: 16px 20px;
}
.table-card :deep(.el-card__body) {
  padding: 16px 20px;
}
</style>