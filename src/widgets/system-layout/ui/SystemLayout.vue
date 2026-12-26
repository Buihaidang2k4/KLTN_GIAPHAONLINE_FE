<script setup lang="ts">
import Sidebar from './Sidebar.vue'
import TopBar from './SystemTopbar.vue';
</script>

<template>
    <div class="flex h-dvh bg-gray-100">

        <Sidebar />

        <div class="flex-1 min-w-0 flex flex-col">

            <TopBar />

            <main class="flex-1 overflow-y-auto overflow-x-hidden p-2 sm:p-6">
                <RouterView />
            </main>

        </div>

    </div>
</template>