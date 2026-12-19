<template>
  <div class="ticket-create">
    <el-card>
      <template #header>
        <span>创建工单</span>
      </template>
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="80px"
        @submit.prevent="submit"
      >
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
            :rows="5"
            placeholder="请输入工单描述"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" native-type="submit">
            提交
          </el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createTicket } from '@/api/ticket'

const router = useRouter()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({ title: '', priority: 'medium', description: '' })
const rules = {
  title: [{ required: true, message: '请输入工单标题', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  description: [{ required: true, message: '请输入工单描述', trigger: 'blur' }],
}

async function submit() {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (!valid) return
    doSubmit()
  })
}

async function doSubmit() {
  loading.value = true
  try {
    const { data } = await createTicket({ ...form })
    ElMessage.success('工单创建成功')
    router.push(`/tickets/${data?.id || 'new'}`)
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '创建失败')
  } finally {
    loading.value = false
  }
}
</script>
