<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Plus, Save, Trash2, Users } from 'lucide-vue-next'
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { GENDER, LIFE_STATUS, RELATION_TYPE, type Gender, type LifeStatus } from '@/shared/constants/type.constants'
import type { ChildrenReq } from '@/shared/types/family/family-tree.types'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'

const MAX_ROWS = 20

const props = defineProps<{ open: boolean; parent: any; partners: any[]; saving: boolean }>()
const emit = defineEmits<{ close: []; save: [data: ChildrenReq] }>()

let key = 0
const newRow = (order: number) => ({
    key: key++,
    fullName: '',
    gender: GENDER.MALE as Gender,
    birthDate: '',
    birthOrder: order,
    lifeStatus: LIFE_STATUS.ALIVE as LifeStatus,
    childType: RELATION_TYPE.CHILD as number,
})

const partnerId = ref<number | null>(null)
const rows = ref([newRow(1)])
const filled = computed(() => rows.value.filter((r) => r.fullName.trim()))

watch(() => props.open, (open) => {
    if (!open) return
    partnerId.value = props.partners.length === 1 ? props.partners[0].id : null
    const next = (props.parent?.childs?.length ?? 0) + 1
    rows.value = [newRow(next), newRow(next + 1), newRow(next + 2)]
})

const addRow = () => rows.value.push(newRow((rows.value[rows.value.length - 1]?.birthOrder ?? 0) + 1))

const save = () => {
    if (!filled.value.length) {
        notify.error(t('treePlus.needName'))
        return
    }
    emit('save', {
        partnerId: partnerId.value ?? undefined,
        children: filled.value.map(({ key: _, ...row }) => ({
            ...row,
            fullName: row.fullName.trim(),
            birthDate: row.birthDate || undefined,
        })),
    })
}
</script>

<template>
    <AppModal :open="open" :title="t('treePlus.bulkTitle')" :subtitle="parent?.personName" :icon="Users" size="full"
        :close-on-backdrop="false" @close="emit('close')">
        <form class="space-y-3" @submit.prevent="save">
            <label class="block max-w-sm text-sm font-semibold">{{ t('treePlus.otherParent') }}
                <select v-model="partnerId" class="app-control mt-1 w-full">
                    <option :value="null">{{ t('treePlus.unknownParent') }}</option>
                    <option v-for="p in partners" :key="p.id" :value="p.id">{{ p.personName }}</option>
                </select>
            </label>
            <p class="text-xs text-ink-muted">{{ t('treePlus.bulkHint') }}</p>

            <div class="overflow-x-auto">
                <table v-stack-table class="w-full text-sm">
                    <thead>
                        <tr class="text-left text-xs font-bold uppercase text-ink-muted">
                            <th class="p-1">{{ t('treePlus.order') }}</th>
                            <th class="p-1">{{ t('treePlus.name') }}</th>
                            <th class="p-1">{{ t('treePlus.gender') }}</th>
                            <th class="p-1">{{ t('treePlus.birthDate') }}</th>
                            <th class="p-1">{{ t('treePlus.status') }}</th>
                            <th class="p-1">{{ t('treePlus.childType') }}</th>
                            <th class="p-1"></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(row, index) in rows" :key="row.key">
                            <td class="p-1"><input v-model.number="row.birthOrder" type="number" min="1" class="app-control w-16" /></td>
                            <td class="p-1"><input v-model="row.fullName" maxlength="255" class="app-control min-w-48 w-full" /></td>
                            <td class="p-1">
                                <select v-model="row.gender" class="app-control">
                                    <option :value="GENDER.MALE">{{ t('treePlus.male') }}</option>
                                    <option :value="GENDER.FEMALE">{{ t('treePlus.female') }}</option>
                                </select>
                            </td>
                            <td class="p-1"><input v-model="row.birthDate" type="date" class="app-control" /></td>
                            <td class="p-1">
                                <select v-model="row.lifeStatus" class="app-control">
                                    <option :value="LIFE_STATUS.ALIVE">{{ t('treePlus.alive') }}</option>
                                    <option :value="LIFE_STATUS.DECEASED">{{ t('treePlus.deceased') }}</option>
                                </select>
                            </td>
                            <td class="p-1">
                                <select v-model="row.childType" class="app-control">
                                    <option :value="RELATION_TYPE.CHILD">{{ t('treePlus.biological') }}</option>
                                    <option :value="RELATION_TYPE.ADOPTED_CHILD">{{ t('treePlus.adopted') }}</option>
                                </select>
                            </td>
                            <td class="p-1">
                                <AppIconButton v-if="rows.length > 1" :icon="Trash2" :label="t('treePlus.removeRow')" size="sm"
                                    @click="rows.splice(index, 1)" />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="flex flex-wrap justify-between gap-2">
                <AppButton :icon="Plus" variant="secondary" :disabled="rows.length >= MAX_ROWS" @click="addRow">{{ t('treePlus.addRow') }}</AppButton>
                <AppButton :icon="Save" type="submit" :loading="saving">{{ t('treePlus.saveCount', { n: filled.length }) }}</AppButton>
            </div>
        </form>
    </AppModal>
</template>
