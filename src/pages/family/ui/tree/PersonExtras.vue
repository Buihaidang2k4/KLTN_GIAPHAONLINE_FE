<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { ArrowDown, ArrowUp, Flame, GripVertical, ImagePlus, PenLine, QrCode, Send, Trash2 } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { treeExtraService, type Memorial, type PersonPhoto } from '@/shared/api/tree-extra.service'
import { LIFE_STATUS } from '@/shared/constants/type.constants'
import { getApiErrorMessage } from '@/shared/utils/get-api-error-message'
import { notify } from '@/shared/utils/notify'
import { t, localeTag } from '@/shared/i18n'

/** Phần mở rộng của bảng thông tin: thứ con, album, tưởng niệm, mã QR, đề xuất sửa. */
const props = defineProps<{ person: any; nodes: any[]; canWrite: boolean }>()
const emit = defineEmits<{ changed: [] }>()

const photos = ref<PersonPhoto[]>([])
const memorial = ref<Memorial>({ incenseCount: 0, messages: [] })
const message = ref('')
const qrUrl = ref('')
const proposing = ref(false)
const form = reactive<Record<string, string>>({})
const note = ref('')
const busy = ref(false)
const FIELDS = ['fullName', 'birthDate', 'deathDate', 'originPlace', 'placeOfResidence', 'phoneNumber', 'biography']

const deceased = computed(() => props.person.lifeStatus === LIFE_STATUS.DECEASED)
const siblingsOrder = computed(() => props.nodes
    .filter((n) => n.fid === props.person.id || n.mid === props.person.id)
    .sort((a, b) => (a.birthOrder ?? 99) - (b.birthOrder ?? 99)))
const ordered = ref<any[]>([])
watch(siblingsOrder, (list) => (ordered.value = [...list]), { immediate: true })

async function run(action: () => Promise<unknown>, done?: string) {
    busy.value = true
    try {
        await action()
        if (done) notify.success(t('notify.info'), done)
    } catch (error) {
        notify.error(t('notify.info'), getApiErrorMessage(error) || t('treeExtra.failed'))
    } finally {
        busy.value = false
    }
}

const loadPhotos = async () => (photos.value = await treeExtraService.photos(props.person.id))
const loadMemorial = async () => (memorial.value = await treeExtraService.memorial(props.person.id))
run(async () => {
    await loadPhotos()
    if (deceased.value) await loadMemorial()
})

// ---------- Thứ con ----------
let dragged = -1
function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= ordered.value.length || from === to) return
    const list = [...ordered.value]
    list.splice(to, 0, ...list.splice(from, 1))
    ordered.value = list
    run(async () => {
        await treeExtraService.orderChildren(props.person.id, list.map((n) => n.id))
        emit('changed')
    })
}

// ---------- Album ----------
function upload(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = ''
    if (file) run(async () => {
        await treeExtraService.addPhoto(props.person.id, file, file.name.replace(/\.[^.]+$/, ''))
        await loadPhotos()
    })
}
const removePhoto = (id: number) => run(async () => {
    await treeExtraService.deletePhoto(id)
    await loadPhotos()
})

// ---------- Tưởng niệm ----------
const remember = (incense: boolean) => run(async () => {
    await treeExtraService.addMemorial(props.person.id, incense ? '' : message.value, incense)
    if (!incense) message.value = ''
    await loadMemorial()
})
const removeMessage = (id: number) => run(async () => {
    await treeExtraService.deleteMemorial(id)
    await loadMemorial()
})

// ---------- QR và đề xuất ----------
const showQr = () => run(async () => {
    qrUrl.value = URL.createObjectURL(await treeExtraService.qr(props.person.id))
})
onBeforeUnmount(() => qrUrl.value && URL.revokeObjectURL(qrUrl.value))

const sendProposal = () => run(async () => {
    await treeExtraService.propose(props.person.id, { ...form }, note.value)
    proposing.value = false
    note.value = ''
    Object.keys(form).forEach((key) => delete form[key])
}, t('treeExtra.proposalSent'))
</script>

<template>
    <section v-if="canWrite && ordered.length > 1">
        <h3 class="font-bold text-ink">{{ t('treeExtra.childOrder') }}</h3>
        <ol class="mt-1 space-y-1">
            <li v-for="(child, index) in ordered" :key="child.id" draggable="true"
                class="flex cursor-grab items-center gap-2 rounded-md border border-line bg-surface px-2 py-1"
                @dragstart="dragged = index" @dragover.prevent @drop.prevent="move(dragged, index)">
                <GripVertical class="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                <span class="min-w-0 flex-1 truncate">{{ index + 1 }}. {{ child.personName }}</span>
                <AppIconButton :icon="ArrowUp" :label="t('treeExtra.moveUp')" size="sm" :disabled="busy || index === 0" @click="move(index, index - 1)" />
                <AppIconButton :icon="ArrowDown" :label="t('treeExtra.moveDown')" size="sm" :disabled="busy || index === ordered.length - 1" @click="move(index, index + 1)" />
            </li>
        </ol>
    </section>

    <section>
        <div class="flex items-center justify-between">
            <h3 class="font-bold text-ink">{{ t('treeExtra.album') }}</h3>
            <label v-if="canWrite" class="app-btn app-btn--secondary app-btn--sm cursor-pointer">
                <ImagePlus class="size-3.5" />{{ t('treeExtra.addPhoto') }}
                <input type="file" accept="image/*" class="sr-only" :disabled="busy" @change="upload">
            </label>
        </div>
        <p v-if="!photos.length" class="text-ink-muted">{{ t('treePlus.none') }}</p>
        <ul v-else class="mt-2 grid grid-cols-3 gap-2">
            <li v-for="photo in photos" :key="photo.id" class="relative">
                <a :href="photo.url" target="_blank" rel="noopener">
                    <img :src="photo.url" :alt="photo.caption ?? ''" class="aspect-square w-full rounded-md object-cover">
                </a>
                <AppIconButton v-if="photo.canDelete" :icon="Trash2" :label="t('common.delete')" variant="danger" size="sm"
                    class="absolute right-0 top-0 bg-white/90" @click="removePhoto(photo.id)" />
            </li>
        </ul>
    </section>

    <section v-if="deceased" class="rounded-lg border border-accent-line bg-accent-soft p-3">
        <h3 class="font-bold text-ink">{{ t('treeExtra.memorial') }}</h3>
        <div class="mt-2 flex items-center gap-3">
            <AppButton :icon="Flame" size="sm" :disabled="busy" @click="remember(true)">{{ t('treeExtra.incense') }}</AppButton>
            <span class="text-xs text-ink-muted">{{ t('treeExtra.incenseCount', { n: memorial.incenseCount }) }}</span>
        </div>
        <textarea v-model="message" rows="2" maxlength="500" class="app-control mt-2 w-full" :placeholder="t('treeExtra.messagePlaceholder')" />
        <AppButton :icon="Send" variant="secondary" size="sm" class="mt-1" :disabled="busy || !message.trim()" @click="remember(false)">{{ t('treeExtra.send') }}</AppButton>
        <ul class="mt-2 max-h-48 space-y-2 overflow-y-auto">
            <li v-for="item in memorial.messages" :key="item.id" class="flex items-start gap-2 text-xs">
                <div class="min-w-0 flex-1">
                    <b class="text-ink">{{ item.authorName }}</b>
                    <span class="text-ink-muted"> · {{ new Date(item.createdAt).toLocaleDateString(localeTag()) }}</span>
                    <p class="text-ink">{{ item.message || t('treeExtra.litIncense') }}</p>
                </div>
                <AppIconButton v-if="item.canDelete" :icon="Trash2" :label="t('common.delete')" size="sm" @click="removeMessage(item.id)" />
            </li>
        </ul>
    </section>

    <section class="space-y-2">
        <div class="flex flex-wrap gap-2">
            <AppButton :icon="QrCode" variant="secondary" size="sm" :disabled="busy" @click="showQr">{{ t('treeExtra.qr') }}</AppButton>
            <AppButton :icon="PenLine" variant="secondary" size="sm" @click="proposing = !proposing">{{ t('treeExtra.propose') }}</AppButton>
        </div>
        <div v-if="qrUrl" class="text-center">
            <img :src="qrUrl" :alt="t('treeExtra.qr')" class="mx-auto size-48">
            <a :href="qrUrl" :download="`qr-${person.id}.png`" class="text-brand underline">{{ t('treeExtra.downloadQr') }}</a>
        </div>
        <form v-if="proposing" class="space-y-2" @submit.prevent="sendProposal">
            <p class="text-xs text-ink-muted">{{ t('treeExtra.proposeHint') }}</p>
            <label v-for="field in FIELDS" :key="field" class="block text-xs font-semibold text-ink-muted">
                {{ t(`treeExtra.field.${field}`) }}
                <input v-model="form[field]" :type="field.endsWith('Date') ? 'date' : 'text'" class="app-control mt-0.5 w-full">
            </label>
            <input v-model="note" maxlength="500" class="app-control w-full" :placeholder="t('treeExtra.note')">
            <AppButton :icon="Send" type="submit" size="sm" :disabled="busy || !Object.values(form).some(Boolean)">{{ t('treeExtra.send') }}</AppButton>
        </form>
    </section>
</template>
