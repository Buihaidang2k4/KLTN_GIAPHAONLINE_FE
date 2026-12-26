<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryValue } from 'vue-router'
import { useDebounceFn } from '@vueuse/core'
import L from 'leaflet'
import { List, MapPin, MapPinOff, MapPinPlus, Navigation, Pencil, Plus, Search, Trash2, UserRound, X } from 'lucide-vue-next'
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import AppPagination from '@/shared/ui/AppPagination.vue'
import ConfirmForm from '@/shared/ui/ConfirmForm.vue'
import { useDeleteGraveMutation, useGraveListQuery, useGraveMarkersQuery, useGraveOptionsQuery, useRefreshGraves } from '@/entities/grave/api/useGraves'
import { useFamilyStore } from '@/entities/family/model/useFamilyStore'
import type { Grave, GraveFilter } from '@/shared/types/family/heritage.types'
import { formatDate } from '@/shared/utils/format-date'
import { t } from '@/shared/i18n'
import GraveFormModal from './grave/GraveFormModal.vue'
import { createMap, directionsUrl, pin, VIETNAM } from './grave/map'

const PAGE_SIZE = 20
/** Số người chưa có mộ hiện sẵn để bấm thêm nhanh. */
const QUICK_ADD_LIMIT = 8
const SORTS = {
    generation: 'generation,asc',
    name: 'fullName,asc',
    deathDate: 'deathDate,desc',
} as const
type SortKey = keyof typeof SORTS

const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)
const route = useRoute()
const router = useRouter()

// ---------- bộ lọc, lưu trên URL để tải lại trang hoặc gửi link vẫn giữ ----------
const text = (value: LocationQueryValue | LocationQueryValue[] | undefined) => (typeof value === 'string' ? value : '')

const keyword = computed(() => text(route.query.keyword))
const generation = computed(() => Number(text(route.query.generation)) || undefined)
const pinned = computed(() => ({ true: true, false: false })[text(route.query.pinned) as 'true' | 'false'])
const sort = computed<SortKey>(() => {
    const value = text(route.query.sort)
    return value in SORTS ? (value as SortKey) : 'generation'
})
const page = computed(() => Math.max(Math.floor(Number(text(route.query.page)) || 1) - 1, 0))

/** Đổi bộ lọc thì về trang đầu, trừ khi chính trang là thứ đang đổi. */
const setQuery = (patch: Record<string, string | number | boolean | undefined>) => {
    const query: Record<string, string> = {}
    for (const [key, value] of Object.entries({ ...route.query, page: undefined, ...patch })) {
        if (value !== undefined && value !== null && value !== '') query[key] = String(value)
    }
    router.replace({ query })
}

const keywordInput = ref(keyword.value)
watch(keyword, (value) => {
    if (value !== keywordInput.value.trim()) keywordInput.value = value
})
const applyKeyword = useDebounceFn(() => {
    const value = keywordInput.value.trim()
    if (value !== keyword.value) setQuery({ keyword: value })
}, 350)

const hasFilter = computed(() => !!keyword.value || generation.value !== undefined || pinned.value !== undefined)
const clearFilter = () => {
    keywordInput.value = ''
    setQuery({ keyword: undefined, generation: undefined, pinned: undefined })
}

// ---------- dữ liệu ----------
const filter = computed<GraveFilter>(() => ({
    keyword: keyword.value || undefined,
    generation: generation.value,
    pinned: pinned.value,
}))
const { data: options } = useGraveOptionsQuery(familyId)
const sortParam = computed(() => SORTS[sort.value])
const { data: list, isLoading } = useGraveListQuery(familyId, filter, page, PAGE_SIZE, sortParam)
const { data: markerData } = useGraveMarkersQuery(familyId, filter)
const canEdit = computed(() => options.value?.canEdit ?? false)
const graves = computed(() => list.value?.items ?? [])

// Xoá dòng cuối của trang cuối thì lùi về trang còn dữ liệu
watch(list, (value) => {
    if (value && !value.items.length && value.page > 0) setQuery({ page: Math.max(value.totalPages, 1) })
})

const refresh = useRefreshGraves(familyId)

// ---------- bản đồ ----------
const mapElement = ref<HTMLElement>()
const selectedId = ref<number | null>(null)
let map: L.Map | undefined
const layer = L.layerGroup()

const markers = new Map<number, L.Marker>()
const markerIcon = (personId: number) => pin(personId === selectedId.value ? '#b91c1c' : '#64748b')

const draw = () => {
    if (!map) return
    layer.clearLayers()
    markers.clear()
    for (const grave of markerData.value ?? []) {
        const popup = document.createElement('div')
        const name = document.createElement('b')
        name.textContent = grave.fullName
        const link = document.createElement('a')
        link.href = directionsUrl(grave.latitude, grave.longitude)
        link.target = '_blank'
        link.rel = 'noopener'
        link.textContent = t('heritage.grave.directions')
        link.style.display = 'block'
        popup.append(name, link)

        const marker = L.marker([grave.latitude, grave.longitude], { icon: markerIcon(grave.personId) })
            .bindPopup(popup)
            .on('click', () => selectFromMap(grave.personId))
            .addTo(layer)
        markers.set(grave.personId, marker)
    }
}

const highlight = () => markers.forEach((marker, personId) => marker.setIcon(markerIcon(personId)))

const selectFromMap = async (personId: number) => {
    selectedId.value = personId
    highlight()
    await nextTick()
    document.getElementById(`grave-${personId}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}

/** Thu bản đồ vừa đủ các mộ khớp bộ lọc. */
const fit = () => {
    if (!map) return
    const points = (markerData.value ?? []).map((g) => [g.latitude, g.longitude] as L.LatLngTuple)
    if (points.length) map.fitBounds(points, { padding: [40, 40], maxZoom: 16, animate: false })
    else map.setView(VIETNAM, 5, { animate: false })
}

watch(mapElement, (element) => {
    if (!element || map) return
    map = createMap(element)
    layer.addTo(map)
    draw()
    fit()
})
watch(markerData, () => {
    draw()
    fit()
})
watch(familyId, () => (selectedId.value = null))
onBeforeUnmount(() => map?.remove())

const showOnMap = (grave: Grave) => {
    if (grave.latitude == null || grave.longitude == null) return
    selectedId.value = grave.personId
    highlight()
    map?.setView([grave.latitude, grave.longitude], 17, { animate: false })
    markers.get(grave.personId)?.openPopup()
    // Màn hẹp thì bản đồ nằm phía trên danh sách
    if (window.innerWidth < 1024) mapElement.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const candidates = computed(() => options.value?.candidates ?? [])
const showAllCandidates = ref(false)
const shownCandidates = computed(() =>
    showAllCandidates.value ? candidates.value : candidates.value.slice(0, QUICK_ADD_LIMIT))

const PIN_OPTIONS = [
    { value: '', label: t('heritage.grave.allPins'), icon: List },
    { value: 'true', label: t('heritage.grave.pinned'), icon: MapPin },
    { value: 'false', label: t('heritage.grave.unpinned'), icon: MapPinOff },
]

// ---------- thêm, sửa, xoá ----------
const showForm = ref(false)
const editing = ref<Grave | null>(null)
const addingPersonId = ref<number | null>(null)
const openForm = (grave: Grave | null = null, personId: number | null = null) => {
    editing.value = grave
    addingPersonId.value = personId
    showForm.value = true
}
const onSaved = async () => {
    showForm.value = false
    await refresh()
}

const deleting = ref<Grave | null>(null)
const { mutate: deleteGrave, isPending: removing } = useDeleteGraveMutation(familyId)
const remove = () => {
    if (!deleting.value) return
    const { personId } = deleting.value
    deleteGrave(personId, {
        onSuccess: () => {
            if (selectedId.value === personId) selectedId.value = null
            deleting.value = null
        },
    })
}
</script>

<template>
    <div class="min-h-screen bg-surface p-4 md:p-8">
        <div class="max-w-7xl mx-auto space-y-5">
            <PageHeader :title="t('heritage.grave.title')" :description="t('heritage.grave.description')" :icon="MapPin">
                <template #actions>
                    <AppButton v-if="canEdit" :icon="Plus" @click="openForm()">{{ t('heritage.grave.add') }}</AppButton>
                </template>
            </PageHeader>

            <section v-if="canEdit && candidates.length" class="rounded-2xl border border-line bg-white p-4">
                <h2 class="mb-3 text-sm font-bold text-ink">{{ t('heritage.grave.missing', { n: candidates.length }) }}</h2>
                <div class="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                    <button v-for="person in shownCandidates" :key="person.personId" type="button"
                        class="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 text-sm font-semibold text-ink-muted hover:border-brand hover:bg-brand-soft hover:text-brand"
                        @click="openForm(null, person.personId)">
                        <Plus class="size-3.5" aria-hidden="true" />
                        {{ person.fullName }}
                    </button>
                    <button v-if="candidates.length > shownCandidates.length" type="button"
                        class="min-h-9 cursor-pointer px-2 text-sm font-semibold text-brand hover:underline"
                        @click="showAllCandidates = true">
                        {{ t('heritage.grave.showMore', { n: candidates.length - shownCandidates.length }) }}
                    </button>
                </div>
            </section>

            <div class="flex flex-wrap items-center gap-2">
                <div class="relative min-w-56 flex-1">
                    <Search class="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input v-model="keywordInput" type="search" class="app-control w-full pl-10"
                        :placeholder="t('heritage.grave.search')" :aria-label="t('heritage.grave.search')"
                        @input="applyKeyword" />
                </div>
                <AppSegmented :model-value="pinned === undefined ? '' : String(pinned)" :options="PIN_OPTIONS"
                    :label="t('heritage.grave.colPin')" @update:model-value="setQuery({ pinned: String($event) })" />
                <select :value="generation ?? ''" class="app-control !w-auto" :aria-label="t('heritage.grave.colGeneration')"
                    @change="setQuery({ generation: ($event.target as HTMLSelectElement).value })">
                    <option value="">{{ t('heritage.grave.allGenerations') }}</option>
                    <option v-for="n in options?.generations" :key="n" :value="n">{{ t('heritage.generation', { n }) }}</option>
                </select>
                <select :value="sort" class="app-control !w-auto"
                    @change="setQuery({ sort: ($event.target as HTMLSelectElement).value })">
                    <option value="generation">{{ t('heritage.grave.sortGeneration') }}</option>
                    <option value="name">{{ t('heritage.grave.sortName') }}</option>
                    <option value="deathDate">{{ t('heritage.grave.sortDeathDate') }}</option>
                </select>
                <AppButton v-if="hasFilter" :icon="X" variant="ghost" size="sm" @click="clearFilter">
                    {{ t('heritage.grave.clearFilter') }}
                </AppButton>
            </div>

            <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,26rem)_1fr]">
                <div ref="mapElement"
                    class="relative isolate h-[40vh] rounded-2xl border border-line lg:sticky lg:top-4 lg:order-2 lg:h-[75vh]" />

                <section class="space-y-3 lg:order-1">
                    <p class="text-sm font-semibold text-ink-muted">{{ t('heritage.grave.total', { n: list?.totalElements ?? 0 }) }}</p>

                    <div v-if="isLoading" class="flex justify-center py-12">
                        <span class="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                    </div>
                    <p v-else-if="!graves.length"
                        class="rounded-2xl border border-dashed border-line bg-white px-4 py-12 text-center text-sm text-ink-muted">
                        {{ t(hasFilter ? 'heritage.grave.noResult' : 'heritage.grave.empty') }}
                    </p>

                    <article v-for="grave in graves" :id="`grave-${grave.personId}`" :key="grave.personId"
                        class="rounded-2xl border bg-white p-3 shadow-sm transition-colors"
                        :class="grave.personId === selectedId ? 'border-brand bg-brand-soft' : 'border-line'">
                        <div class="flex items-start gap-3">
                            <a v-if="grave.imageUrl" :href="grave.imageUrl" target="_blank" rel="noopener" class="shrink-0">
                                <img :src="grave.imageUrl" :alt="grave.fullName" class="size-16 rounded-xl object-cover" />
                            </a>
                            <span v-else class="flex size-16 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink-muted">
                                <UserRound class="size-7" aria-hidden="true" />
                            </span>

                            <component :is="grave.latitude != null ? 'button' : 'div'"
                                :type="grave.latitude != null ? 'button' : undefined"
                                :title="grave.latitude != null ? t('heritage.grave.showOnMap') : undefined"
                                class="min-w-0 flex-1 text-left" :class="{ 'cursor-pointer': grave.latitude != null }"
                                @click="showOnMap(grave)">
                                <span class="flex flex-wrap items-center gap-2">
                                    <b class="text-ink">{{ grave.fullName }}</b>
                                    <span v-if="grave.generation" class="rounded-full bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-muted">
                                        {{ t('heritage.generation', { n: grave.generation }) }}
                                    </span>
                                </span>
                                <span v-if="grave.memorialDate" class="mt-1 block text-sm font-semibold text-amber-700">
                                    {{ t('heritage.grave.memorial', { date: grave.memorialDate }) }}
                                </span>
                                <span v-if="grave.deathDate" class="block text-xs text-ink-muted">
                                    {{ t('heritage.grave.died') }}: {{ formatDate(grave.deathDate).split('-').reverse().join('/') }}
                                </span>
                                <span v-if="grave.location" class="mt-1 line-clamp-2 block text-sm text-ink-muted">{{ grave.location }}</span>
                            </component>
                        </div>

                        <div class="mt-2 flex flex-wrap items-center gap-1 border-t border-line pt-2">
                            <a v-if="grave.latitude != null && grave.longitude != null"
                                :href="directionsUrl(grave.latitude, grave.longitude)" target="_blank" rel="noopener"
                                class="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-brand hover:bg-surface-muted">
                                <Navigation class="size-4" aria-hidden="true" />{{ t('heritage.grave.directions') }}
                            </a>
                            <button v-else-if="canEdit" type="button"
                                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-amber-700 hover:bg-amber-50"
                                @click="openForm(grave)">
                                <MapPinPlus class="size-4" aria-hidden="true" />{{ t('heritage.grave.pin') }}
                            </button>
                            <span v-else class="px-2 text-sm text-ink-muted">{{ t('heritage.grave.unpinned') }}</span>

                            <div v-if="canEdit" class="ml-auto flex gap-1">
                                <AppIconButton :icon="Pencil" :label="t('heritage.edit')" size="sm" @click="openForm(grave)" />
                                <AppIconButton :icon="Trash2" :label="t('heritage.delete')" variant="danger" size="sm" @click="deleting = grave" />
                            </div>
                        </div>
                    </article>

                    <AppPagination v-if="(list?.totalPages ?? 1) > 1" :page="page" :total-pages="list?.totalPages ?? 1"
                        :has-next="list?.hasNext ?? false" :has-prev="list?.hasPrevious ?? false"
                        @next="setQuery({ page: page + 2 })" @prev="setQuery({ page })" />
                </section>
            </div>
        </div>

        <GraveFormModal v-if="familyId" :open="showForm" :family-id="familyId" :grave="editing"
            :initial-person-id="addingPersonId" :candidates="candidates" @close="showForm = false" @saved="onSaved" />
        <ConfirmForm :show="!!deleting" :is-loading="removing" :title="t('heritage.grave.confirmDeleteTitle')"
            :description="t('heritage.grave.confirmDelete', { name: deleting?.fullName ?? '' })"
            :confirm-text="t('heritage.delete')" :confirm-icon="Trash2" @close="deleting = null" @confirm="remove" />
    </div>
</template>
