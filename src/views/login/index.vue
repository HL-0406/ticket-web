<template>
  <div class="login-page">
    <el-card class="login-card">
      <h1 class="title">登录</h1>
      <el-form :model="form" :rules="rules" ref="formRef" @submit.prevent="submit">
        <el-form-item prop="username">
          <el-input
            v-model.trim="form.username"
            placeholder="用户名"
            :prefix-icon="User"
            name="username"
            autocomplete="username"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="密码"
            :prefix-icon="Lock"
            name="password"
            autocomplete="current-password"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            class="submit-btn"
            :loading="loading"
            native-type="submit"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { login } from '@/api/auth'

const router = useRouter()
const route = useRoute()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function submit() {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (!valid) return
    doLogin()
  })
}

async function doLogin() {
  loading.value = true
  try {
    const { data } = await login({
      username: form.username,
      password: form.password,
    })
    // 兼容 data.xxx 或 data.data.xxx 两种返回结构
    const payload = data?.data || data
    const token = payload?.token
    if (!token) throw new Error('no token in response')

    localStorage.setItem('token', token)
    localStorage.setItem('username', payload?.username || form.username)
    if (payload?.role !== undefined) {
      localStorage.setItem('role', payload.role)
    }
    if (payload?.userId !== undefined) {
      localStorage.setItem('userId', String(payload.userId))
    }

    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/tickets')
  } catch (err) {
    const status = err.response?.status
    if (status === 401 || status === 400) {
      ElMessage.error('用户名或密码错误')
    } else if (err.response) {
      ElMessage.error(err.response.data?.message || `请求失败 (${status})`)
    } else {
      ElMessage.error('网络异常，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 16px;
  background: #f5f7fa;
}
.login-card {
  width: 100%;
  max-width: 380px;
}
.title {
  font-size: 1.25rem;
  text-align: center;
  margin: 0 0 20px;
  color: #303133;
}
.submit-btn {
  width: 100%;
}
</style>
