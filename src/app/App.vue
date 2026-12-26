<script setup lang="ts">
import { RouterView } from 'vue-router';
import { Toaster } from 'vue-sonner';
import { AppOfflineBanner } from '@/shared/ui';
import { computed, watch } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { currentLocale } from '@/shared/i18n';

const queryClient = useQueryClient();
const locale = computed(currentLocale);

// Dữ liệu do máy chủ dịch (câu trả về, mô tả vai trò/quyền) cần tải lại.
watch(locale, () => queryClient.invalidateQueries());
</script>

<template>
    <div class="app-container">
        <AppOfflineBanner />
        <main class="main-content">
            <RouterView :key="locale" />
        </main>

        <Toaster rich-colors position="top-right" :close-button="true" :expand="false" :visible-toasts="5"
            :toast-options="{
                style: { padding: '12px 16px', borderRadius: '12px' },
                class: 'my-custom-toast',
            }" />
    </div>
</template>

<style>
.app-container {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
}

.main-content {
    flex: 1;
}

body,
html {
    margin: 0;
    padding: 0;
    height: 100%;
    scroll-behavior: smooth;
}
</style>
