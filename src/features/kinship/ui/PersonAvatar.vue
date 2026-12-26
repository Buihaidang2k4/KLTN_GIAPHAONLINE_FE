<script setup lang="ts">
import { computed } from 'vue'
import type { KinshipPerson } from '@/shared/types/family/heritage.types'
import { GENDER } from '@/shared/constants/type.constants'

/** Ảnh đại diện; chưa có ảnh thì hiện chữ cái của tên, nền theo màu nam chàm / nữ son như trên cây. */
const props = defineProps<{ person: KinshipPerson }>()
const initial = computed(() => props.person.fullName.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() ?? '?')
</script>

<template>
    <img v-if="person.avatarUrl" :src="person.avatarUrl" alt="" class="shrink-0 rounded-full object-cover" />
    <span v-else aria-hidden="true" class="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white"
        :class="person.gender === GENDER.FEMALE ? 'bg-[#98352d]' : 'bg-[#27486b]'">{{ initial }}</span>
</template>
