<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { Search, X } from 'lucide-vue-next'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import PersonAvatar from './PersonAvatar.vue'
import type { KinshipPerson } from '@/shared/types/family/heritage.types'
import { GENDER, LIFE_STATUS } from '@/shared/constants/type.constants'
import { formatDate } from '@/shared/utils/format-date'
import { t } from '@/shared/i18n'

/** Một bên của phép tra: ô tìm người, bên dưới là hồ sơ của người đã chọn. */
/** compact: chỉ hiện ảnh, tên, đời của người đã chọn thay cho cả hồ sơ. */
const props = defineProps<{ title: string; people: KinshipPerson[]; excludeId: number | null; compact?: boolean }>()
const selectedId = defineModel<number | null>({ required: true })

const keyword = ref('')
const open = ref(false)
const active = ref(0)
const listId = useId()

const byId = computed(() => new Map(props.people.map((p) => [p.personId, p])))
const selected = computed(() => (selectedId.value ? byId.value.get(selectedId.value) ?? null : null))

// Gõ không dấu vẫn tìm ra: "to" khớp "Tổ", "dat" khớp "Đạt"
const plain = (value: string) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()

const matches = computed(() => {
    const words = plain(keyword.value).split(/\s+/).filter(Boolean)
    return props.people.filter(
        (p) => p.personId !== props.excludeId && words.every((word) => plain(p.fullName).includes(word)),
    )
})
watch(keyword, () => (active.value = 0))

const years = (p: KinshipPerson) => {
    const birth = p.birthDate?.slice(0, 4)
    const death = p.deathDate?.slice(0, 4)
    if (!birth && !death) return t('familyChart.unknownYears')
    return death ? `${birth ?? '?'} – ${death}` : birth!
}
const summary = (p: KinshipPerson) =>
    [p.generation ? t('heritage.generation', { n: p.generation }) : '', years(p)].filter(Boolean).join(' · ')

const nameOf = (id: number | null) => (id ? byId.value.get(id)?.fullName : undefined) ?? t('heritage.kinship.notRecorded')

const details = computed(() => {
    const p = selected.value
    if (!p) return []
    const gender = p.gender === GENDER.FEMALE ? t('heritage.kinship.female')
        : p.gender === GENDER.MALE ? t('heritage.kinship.male') : t('heritage.kinship.otherGender')
    return [
        { label: t('heritage.kinship.gender'), value: gender },
        { label: t('heritage.kinship.birth'), value: p.birthDate ? formatDate(p.birthDate) : t('heritage.kinship.notRecorded') },
        ...(p.lifeStatus === LIFE_STATUS.DECEASED
            ? [{ label: t('heritage.kinship.death'), value: p.deathDate ? formatDate(p.deathDate) : t('heritage.kinship.notRecorded') }]
            : []),
        { label: t('heritage.kinship.father'), value: nameOf(p.fatherId) },
        { label: t('heritage.kinship.mother'), value: nameOf(p.motherId) },
        { label: t('heritage.kinship.origin'), value: p.originPlace || t('heritage.kinship.notRecorded') },
    ]
})

const pick = (person: KinshipPerson) => {
    selectedId.value = person.personId
    keyword.value = ''
    open.value = false
}

const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') open.value = false
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        open.value = true
        const step = event.key === 'ArrowDown' ? 1 : -1
        active.value = Math.max(0, Math.min(matches.value.length - 1, active.value + step))
    } else if (event.key === 'Enter' && open.value && matches.value[active.value]) {
        event.preventDefault()
        pick(matches.value[active.value]!)
    }
}

// Rời khỏi cả ô tìm lẫn danh sách thì đóng
const onFocusOut = (event: FocusEvent) => {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) open.value = false
}
</script>

<template>
    <section class="space-y-3">
        <h2 class="text-base font-bold text-ink">{{ title }}</h2>

        <div class="relative" @focusout="onFocusOut">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-ink-muted" aria-hidden="true" />
            <input v-model="keyword" type="text" role="combobox" autocomplete="off" class="app-control w-full pl-10"
                :aria-expanded="open" :aria-controls="listId" :aria-label="title"
                :placeholder="t('heritage.kinship.search')" @focus="open = true" @click="open = true"
                @input="open = true" @keydown="onKey" />

            <ul v-if="open" :id="listId" role="listbox"
                class="absolute z-20 mt-1 w-full max-h-72 overflow-y-auto rounded-xl border border-line bg-white shadow-lg">
                <li v-if="!matches.length" class="px-4 py-3 text-sm text-ink-muted">{{ t('heritage.kinship.noMatch') }}</li>
                <li v-for="(person, index) in matches" :key="person.personId" role="option"
                    :aria-selected="person.personId === selectedId">
                    <button type="button" tabindex="-1" class="flex w-full items-center gap-3 px-3 py-2 text-left"
                        :class="index === active ? 'bg-brand-soft' : 'hover:bg-surface-muted'"
                        @mousedown.prevent @mouseenter="active = index" @click="pick(person)">
                        <PersonAvatar :person="person" class="size-9 text-sm" />
                        <span class="min-w-0">
                            <span class="block truncate font-semibold text-ink">{{ person.fullName }}</span>
                            <span class="block text-xs text-ink-muted">{{ summary(person) }}</span>
                        </span>
                    </button>
                </li>
            </ul>
        </div>

        <div v-if="compact && selected" class="flex items-center gap-3 rounded-xl border border-line bg-white p-3">
            <PersonAvatar :person="selected" class="size-10 text-sm" />
            <span class="min-w-0 flex-1">
                <span class="block truncate font-semibold text-ink">{{ selected.fullName }}</span>
                <span class="block text-xs text-ink-muted">{{ summary(selected) }}</span>
            </span>
            <AppIconButton :icon="X" :label="t('heritage.kinship.clear')" size="sm" @click="selectedId = null" />
        </div>
        <article v-else-if="selected" class="relative rounded-2xl border border-line bg-white p-5">
            <AppIconButton :icon="X" :label="t('heritage.kinship.clear')" size="sm" class="absolute right-3 top-3"
                @click="selectedId = null" />
            <div class="flex items-center gap-4">
                <PersonAvatar :person="selected" class="size-20 text-2xl" />
                <div class="min-w-0 pr-8">
                    <p class="text-lg font-bold text-ink break-words">{{ selected.fullName }}</p>
                    <p class="text-sm text-ink-muted">{{ summary(selected) }}</p>
                </div>
            </div>
            <dl class="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <template v-for="row in details" :key="row.label">
                    <dt class="text-ink-muted">{{ row.label }}</dt>
                    <dd class="text-ink font-medium break-words">{{ row.value }}</dd>
                </template>
            </dl>
        </article>
        <div v-else-if="!compact" class="rounded-2xl border border-dashed border-line px-5 py-12 text-center text-sm text-ink-muted">
            {{ t('heritage.kinship.emptySlot') }}
        </div>
    </section>
</template>
