<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import L from 'leaflet'
import { LocateFixed, MapPin, Save, X } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import AppModal from '@/shared/ui/AppModal.vue'
import { heritageService } from '@/shared/api/heritage.service'
import type { Grave, GraveCandidate } from '@/shared/types/family/heritage.types'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import { createMap, parseCoordinates, pin } from './map'

const props = defineProps<{
    open: boolean
    familyId: number
    /** null: thêm mộ mới. */
    grave: Grave | null
    candidates: GraveCandidate[]
    /** Người được chọn sẵn khi thêm nhanh từ danh sách chưa có mộ. */
    initialPersonId?: number | null
}>()
const emit = defineEmits<{ close: []; saved: [] }>()

const form = reactive({ latitude: null as number | null, longitude: null as number | null, location: '' })
const personId = ref<number | null>(null)
const personKeyword = ref('')
const image = ref<File | null>(null)
const saving = ref(false)

const matched = computed(() => {
    const word = personKeyword.value.trim().toLowerCase()
    return props.candidates.filter((c) => c.personId === personId.value || c.fullName.toLowerCase().includes(word))
})

const mapElement = ref<HTMLElement>()
let map: L.Map | undefined
let marker: L.Marker | undefined

const draw = () => {
    marker?.remove()
    marker = undefined
    if (!map || form.latitude == null || form.longitude == null) return
    marker = L.marker([form.latitude, form.longitude], { icon: pin('#b91c1c'), draggable: true })
        .on('dragend', (event) => setPoint((event.target as L.Marker).getLatLng()))
        .addTo(map)
}

const setPoint = (point: L.LatLng) => {
    form.latitude = Number(point.lat.toFixed(6))
    form.longitude = Number(point.wrap().lng.toFixed(6))
    draw()
}

const destroyMap = () => {
    map?.remove()
    map = undefined
    marker = undefined
}

watch(mapElement, (element) => {
    destroyMap()
    if (!element) return
    map = createMap(element)
    map.on('click', (event: L.LeafletMouseEvent) => setPoint(event.latlng))
    if (form.latitude != null && form.longitude != null) {
        map.setView([form.latitude, form.longitude], 17, { animate: false })
    }
    draw()
    setTimeout(() => map?.invalidateSize(), 250)
})

watch(() => props.open, (open) => {
    if (!open) return
    personId.value = props.grave?.personId ?? props.initialPersonId ?? null
    pasted.value = ''
    personKeyword.value = ''
    image.value = null
    Object.assign(form, {
        latitude: props.grave?.latitude ?? null,
        longitude: props.grave?.longitude ?? null,
        location: props.grave?.location ?? '',
    })
})

onBeforeUnmount(destroyMap)

const useMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
        (position) => {
            setPoint(L.latLng(position.coords.latitude, position.coords.longitude))
            map?.setView([form.latitude!, form.longitude!], 18, { animate: false })
        },
        () => notify.error(t('heritage.grave.gpsFailed')),
        { enableHighAccuracy: true, timeout: 15000 },
    )
}

const pasted = ref('')
const pasteFailed = computed(() => !!pasted.value.trim() && !parseCoordinates(pasted.value))
watch(pasted, (value) => {
    const point = parseCoordinates(value)
    if (!point) return
    setPoint(L.latLng(point))
    map?.setView(point, 17, { animate: false })
})

const clearPoint = () => {
    form.latitude = null
    form.longitude = null
    draw()
}

const pickImage = (event: Event) => {
    image.value = (event.target as HTMLInputElement).files?.[0] ?? null
}

const save = async () => {
    if (!personId.value) return
    if (form.latitude == null && !form.location.trim()) {
        notify.error(t('heritage.grave.required'))
        return
    }
    saving.value = true
    try {
        await heritageService.saveGrave(props.familyId, personId.value, { ...form })
        // Ảnh tải lỗi thì thông tin mộ vẫn đã lưu, nên vẫn đóng form và làm mới danh sách
        if (image.value) {
            await heritageService.uploadGraveImage(props.familyId, personId.value, image.value).catch(() => undefined)
        }
        notify.success(t('heritage.grave.saved'))
        emit('saved')
    } catch {
        // lỗi đã được http-client hiển thị
    } finally {
        saving.value = false
    }
}
</script>

<template>
    <AppModal :open="open" :title="grave ? t('heritage.grave.editTitle') : t('heritage.grave.add')" :subtitle="grave?.fullName"
        :icon="MapPin" size="lg" :close-on-backdrop="false" @close="emit('close')">
        <form class="space-y-3" @submit.prevent="save">
            <template v-if="!grave">
                <p v-if="!candidates.length" class="text-sm text-amber-700">{{ t('heritage.grave.noCandidate') }}</p>
                <fieldset v-else class="space-y-2">
                    <legend class="text-sm font-semibold">{{ t('heritage.grave.person') }}</legend>
                    <input v-model="personKeyword" class="app-control w-full" :placeholder="t('heritage.grave.personSearch')" />
                    <select v-model="personId" required class="app-control w-full">
                        <option :value="null" disabled>{{ t('heritage.grave.personPlaceholder') }}</option>
                        <option v-for="c in matched" :key="c.personId" :value="c.personId">
                            {{ c.fullName }}<template v-if="c.generation"> · {{ t('heritage.generation', { n: c.generation }) }}</template>
                        </option>
                    </select>
                </fieldset>
            </template>

            <label class="block text-sm font-semibold">{{ t('heritage.grave.location') }}
                <input v-model="form.location" maxlength="255" class="app-control w-full" />
            </label>

            <label class="block text-sm font-semibold">{{ t('heritage.grave.paste') }}
                <input v-model="pasted" class="app-control w-full" :placeholder="t('heritage.grave.pasteHint')"
                    @keydown.enter.prevent />
                <span v-if="pasteFailed" class="block text-xs font-normal text-amber-700">{{ t('heritage.grave.pasteFailed') }}</span>
            </label>

            <p class="text-xs text-ink-muted">{{ t('heritage.grave.hint') }}</p>
            <div ref="mapElement" class="relative isolate h-64 rounded-xl border border-line" />
            <div class="flex flex-wrap items-center gap-2">
                <AppButton :icon="LocateFixed" variant="secondary" size="sm" @click="useMyLocation">
                    {{ t('heritage.grave.myLocation') }}
                </AppButton>
                <AppButton v-if="form.latitude != null" :icon="X" variant="ghost" size="sm" @click="clearPoint">
                    {{ t('heritage.grave.unpin') }}
                </AppButton>
                <span class="text-xs text-ink-muted">
                    {{ form.latitude != null ? `${form.latitude}, ${form.longitude}` : t('heritage.grave.notPinned') }}
                </span>
            </div>

            <label class="block text-sm font-semibold">{{ t('heritage.grave.photo') }}
                <input type="file" accept="image/*" class="app-control w-full" @change="pickImage" />
            </label>
            <img v-if="grave?.imageUrl && !image" :src="grave.imageUrl" :alt="grave.fullName"
                class="size-28 rounded-xl object-cover" />

            <AppButton :icon="Save" type="submit" block :loading="saving" :disabled="!personId">
                {{ t('heritage.save') }}
            </AppButton>
        </form>
    </AppModal>
</template>
