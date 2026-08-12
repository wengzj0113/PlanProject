<template>
  <div class="login-page">
    <a-card class="login-card" title="施工项目甘特管理工具">
      <a-tabs v-model:active-key="mode">
        <a-tab-pane key="login" tab="登录" />
        <a-tab-pane key="register" tab="注册" />
      </a-tabs>
      <a-form layout="vertical" @finish="submit">
        <a-form-item label="用户名"><a-input v-model:value="form.username" required /></a-form-item>
        <a-form-item v-if="mode === 'register'" label="昵称"><a-input v-model:value="form.nickname" /></a-form-item>
        <a-form-item label="密码"><a-input-password v-model:value="form.password" required /></a-form-item>
        <a-button type="primary" html-type="submit" block :loading="loading">{{ mode === 'login' ? '登录' : '注册并登录' }}</a-button>
        <a-alert v-if="error" type="error" :message="error" show-icon class="form-error" />
      </a-form>
    </a-card>
  </div>
</template>
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, register } from '../services/apiProjectRepository'
const router = useRouter(); const mode = ref('login'); const loading = ref(false); const error = ref(''); const form = reactive({ username: '', password: '', nickname: '' })
async function submit() { loading.value = true; error.value = ''; try { if (mode.value === 'login') await login(form.username, form.password); else await register(form.username, form.password, form.nickname); await router.push('/projects') } catch (e: any) { error.value = e?.response?.data?.message ?? e?.message ?? '操作失败' } finally { loading.value = false } }
</script>
<style scoped>
.login-page { min-height: 100vh; display: grid; place-items: center; background: #f5f7fa; }
.login-card { width: min(420px, calc(100vw - 32px)); }
.form-error { margin-top: 16px; }
</style>
