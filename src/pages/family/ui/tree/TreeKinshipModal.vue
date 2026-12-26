<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { ArrowLeftRight, MessagesSquare } from 'lucide-vue-next'
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import KinshipPersonSlot from '@/features/kinship/ui/KinshipPersonSlot.vue'
import { heritageService } from '@/shared/api/heritage.service'
import { GENDER } from '@/shared/constants/type.constants'
import type { KinshipPerson } from '@/shared/types/family/heritage.types'
import { t } from '@/shared/i18n'

/** Chọn hai người trên cây và xem họ gọi nhau thế nào. */
const props = defineProps<{
    pick: { from: number | null; to: number | null } | null
    familyId: number | null | undefined
    nodes: any[]
}>()
const emit = defineEmits<{ close: [] }>()

const fromId = ref<number | null>(null)
const toId = ref<number | null>(null)
watch(() => props.pick, (pick) => {
    fromId.value = pick?.from ?? null
    toId.value = pick?.to ?? null
}, { immediate: true })

const people = computed<KinshipPerson[]>(() =>
    props.nodes.map((n) => ({
        personId: n.id,
        fullName: n.personName ?? '',
        generation: n.generation ?? null,
        gender: n.gender === 'female' ? GENDER.FEMALE : n.gender === 'male' ? GENDER.MALE : null,
        birthDate: n.birthDate || null,
        deathDate: n.deathDate || null,
        lifeStatus: n.lifeStatus ?? null,
        originPlace: n.originPlace ?? null,
        fatherId: n.fid ?? null,
        motherId: n.mid ?? null,
        avatarUrl: n.avatarUrl ?? null,
    })),
)

const { data: result, isFetching, isError } = useQuery({
    queryKey: computed(() => ['kinship', props.familyId, fromId.value, toId.value]),
    queryFn: () => heritageService.kinship(props.familyId!, fromId.value!, toId.value!),
    enabled: computed(() => !!props.pick && !!props.familyId && !!fromId.value && !!toId.value),
})

const swap = () => {
    ;[fromId.value, toId.value] = [toId.value, fromId.value]
}
</script>

<template>
    <AppModal :open="!!pick" :title="t('treePlus.kinship')" :subtitle="t('treePlus.kinshipHint')" :icon="MessagesSquare" size="lg"
        @close="emit('close')">
        <!-- Đủ cao để danh sách gợi ý không bị cắt trong hộp thoại -->
        <div class="min-h-96 space-y-4">
            <div class="grid gap-3 sm:grid-cols-2">
                <KinshipPersonSlot v-model="fromId" compact :title="t('heritage.kinship.first')" :people="people" :exclude-id="toId" />
                <KinshipPersonSlot v-model="toId" compact :title="t('heritage.kinship.second')" :people="people" :exclude-id="fromId" />
            </div>

            <template v-if="fromId && toId">
                <AppButton :icon="ArrowLeftRight" variant="ghost" size="sm" @click="swap">{{ t('heritage.kinship.swap') }}</AppButton>
                <p v-if="isFetching" class="text-sm text-ink-muted" role="status">{{ t('heritage.loading') }}</p>
                <div v-else-if="result && !isError" class="space-y-3 rounded-2xl border border-line bg-surface-muted p-5" aria-live="polite">
                    <p v-if="!result.fromCallsTo" class="text-ink-muted">{{ t('heritage.kinship.unknown') }}</p>
                    <template v-else>
                        <p class="text-ink">
                            <b>{{ result.fromName }}</b> {{ t('heritage.kinship.calls') }} <b>{{ result.toName }}</b>
                            {{ t('heritage.kinship.as') }} <span class="text-2xl font-bold text-brand">{{ result.fromCallsTo }}</span>
                        </p>
                        <p v-if="result.toCallsFrom" class="text-ink">
                            <b>{{ result.toName }}</b> {{ t('heritage.kinship.calls') }} <b>{{ result.fromName }}</b>
                            {{ t('heritage.kinship.as') }} <span class="text-2xl font-bold text-brand">{{ result.toCallsFrom }}</span>
                        </p>
                        <p v-if="result.commonAncestor" class="text-sm text-ink-muted">
                            {{ t('heritage.kinship.ancestor') }}: {{ result.commonAncestor }}
                        </p>
                    </template>
                    <p class="text-xs italic text-ink-muted">{{ t('heritage.kinship.note') }}</p>
                </div>
            </template>
        </div>
    </AppModal>
</template>
