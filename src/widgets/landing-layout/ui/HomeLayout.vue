<script setup lang="ts">
import LandingFooter from '@/widgets/landing-footer/ui/LandingFooter.vue';
import LandingHeader from '@/widgets/landing-header/ui/LandingHeader.vue';
import { RouterView } from 'vue-router';
</script>

<template>
    <div>
        <LandingHeader />
        <main class="main-content">
            <RouterView />
        </main>
        <LandingFooter />
    </div>
</template>

