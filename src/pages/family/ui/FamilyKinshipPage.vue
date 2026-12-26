<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { ArrowLeftRight, Users } from 'lucide-vue-next'
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import KinshipPersonSlot from '@/features/kinship/ui/KinshipPersonSlot.vue'
import { heritageService } from '@/shared/api/heritage.service'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import { t } from '@/shared/i18n'

const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const fromId = ref<number | null>(null)
const toId = ref<number | null>(null)

const { data: people } = useQuery({
    queryKey: computed(() => ['kinship', 'people', familyId.value]),
    queryFn: () => heritageService.kinshipPeople(familyId.value!),
    enabled: computed(() => !!familyId.value),
})

const { data: result, isFetching } = useQuery({
    queryKey: computed(() => ['kinship', familyId.value, fromId.value, toId.value]),
    queryFn: () => heritageService.kinship(familyId.value!, fromId.value!, toId.value!),
    enabled: computed(() => !!familyId.value && !!fromId.value && !!toId.value),
})

watch(familyId, () => {
    fromId.value = null
    toId.value = null
})

const swap = () => {
    ;[fromId.value, toId.value] = [toId.value, fromId.value]
}
</script>

<template>
    <div class="min-h-screen bg-surface p-4 md:p-8">
        <div class="max-w-5xl mx-auto space-y-6">
            <PageHeader :title="t('heritage.kinship.title')" :description="t('heritage.kinship.description')"
                :icon="Users" />

            <div class="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-start">
                <KinshipPersonSlot v-model="fromId" :title="t('heritage.kinship.first')" :people="people ?? []"
                    :exclude-id="toId" />
                <AppButton :icon="ArrowLeftRight" variant="ghost" class="md:mt-9" @click="swap">
                    {{ t('heritage.kinship.swap') }}
                </AppButton>
                <KinshipPersonSlot v-model="toId" :title="t('heritage.kinship.second')" :people="people ?? []"
                    :exclude-id="fromId" />
            </div>

            <p v-if="isFetching" class="text-sm text-ink-muted">{{ t('heritage.loading') }}</p>
            <div v-else-if="result" class="bg-white rounded-2xl border border-line p-6 space-y-4">
                <p v-if="!result.fromCallsTo" class="text-ink-muted">{{ t('heritage.kinship.unknown') }}</p>
                <template v-else>
                    <p class="text-lg text-ink">
                        <b>{{ result.fromName }}</b> {{ t('heritage.kinship.calls') }} <b>{{ result.toName }}</b>
                        {{ t('heritage.kinship.as') }} <span class="text-2xl font-bold text-brand">{{ result.fromCallsTo }}</span>
                    </p>
                    <p v-if="result.toCallsFrom" class="text-lg text-ink">
                        <b>{{ result.toName }}</b> {{ t('heritage.kinship.calls') }} <b>{{ result.fromName }}</b>
                        {{ t('heritage.kinship.as') }} <span class="text-2xl font-bold text-brand">{{ result.toCallsFrom }}</span>
                    </p>
                    <p v-if="result.commonAncestor" class="text-sm text-ink-muted">
                        {{ t('heritage.kinship.ancestor') }}: {{ result.commonAncestor }}
                    </p>
                </template>
                <p class="text-xs text-ink-muted italic">{{ t('heritage.kinship.note') }}</p>
            </div>
        </div>
    </div>
</template>
