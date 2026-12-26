<script setup lang="ts">
import { RouterView } from 'vue-router';
import NavBar from './NavBar.vue';
import TopBar from './Topbar.vue';
import { useFamilyStore } from '@/entities/family/model/useFamilyStore';
import { computed } from 'vue';
import { useFamilySubscriptionStore } from '@/entities/subscription/model/useFamilySubscriptionStore';



const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const subStore = useFamilySubscriptionStore()
subStore.init(familyId)

</script>

<template>
    <div class="flex h-dvh app-paper">
        <NavBar />
        <main class="app-paper min-w-0 flex-1 overflow-auto">
            <TopBar />
            <RouterView />
        </main>
    </div>
</template>

