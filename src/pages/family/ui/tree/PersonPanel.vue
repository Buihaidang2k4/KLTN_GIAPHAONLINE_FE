<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
    Crosshair, GitBranch, MessageCircle, UserRound, Heart, Pencil, Printer, Route, Users, UserPlus, X, ChevronsDownUp, ChevronsUpDown, MessagesSquare,
} from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { usePersonQuery } from '@/entities/family-tree/api/useFamilyTree'
import { LIFE_STATUS, RELATION_TYPE } from '@/shared/constants/type.constants'
import { formatDate } from '@/shared/utils/format-date'
import { t } from '@/shared/i18n'
import { timelineOf } from '@/pages/family/model/tree/analysis'

const props = defineProps<{
    person: any
    nodes: any[]
    canWrite: boolean
    canRelate: boolean
    collapsed: boolean
    meId: number | null
}>()

const emit = defineEmits<{
    close: []
    toggleMe: []
    callMe: []
    select: [id: number]
    center: []
    descendants: []
    line: []
    toggleBranch: []
    print: []
    kinship: []
    edit: []
    addChild: []
    addChildren: []
    addPartner: []
    relation: [partnerId: number, relationType: number]
}>()

// Mô tả mộ không nằm trong dữ liệu cây nên lấy thêm theo từng người
const { data: detail } = usePersonQuery(computed(() => props.person.id))
const graveLocation = computed(() => detail.value?.data?.graveLocation)

const byId = computed(() => new Map(props.nodes.map((n) => [n.id, n])))
const pick = (ids: (number | null | undefined)[]) => ids.map((id) => byId.value.get(id!)).filter(Boolean) as any[]

const parents = computed(() => pick([props.person.fid, props.person.mid]))
const partners = computed(() => pick(props.person.pids ?? []))
const children = computed(() =>
    props.nodes
        .filter((n) => n.fid === props.person.id || n.mid === props.person.id)
        .sort((a, b) => (a.birthOrder ?? 99) - (b.birthOrder ?? 99)),
)
const relationOf = (partnerId: number) =>
    props.person.relations?.find((r: any) => r.partnerId === partnerId)?.relationType ?? RELATION_TYPE.SPOUSE
const relationLabels = {
    [RELATION_TYPE.SPOUSE]: 'treePlus.spouse',
    [RELATION_TYPE.CONCUBINE]: 'treePlus.concubine',
    [RELATION_TYPE.DIVORCED]: 'treePlus.divorced',
} as Record<number, string>

const facts = computed(() =>
    [
        ['treePlus.born', props.person.birthDate],
        ['treePlus.died', props.person.deathDate],
        ['treePlus.memorial', props.person.memorialDate ? formatDate(props.person.memorialDate) : ''],
        ['treePlus.grave', graveLocation.value],
        ['treePlus.origin', props.person.originPlace],
        ['treePlus.residence', props.person.placeOfResidence],
        ['treePlus.phone', props.person.phoneNumber],
    ].filter((row) => row[1]),
)

const timeline = computed(() => timelineOf(props.person, props.nodes))

// ---------- Bấm ra ngoài thì đóng ----------
const panel = ref<HTMLElement | null>(null)
/** Bấm vào những chỗ này không tính là "ra ngoài": thẻ khác trên cây, menu thẻ, hộp thoại, thông báo. */
const KEEP_OPEN = '[data-n-id], [data-ctrl-n-menu-id], .bft-family-menu, [role="dialog"], .fixed.inset-0, [data-sonner-toaster]'
let pressed: { x: number; y: number } | null = null

const onPointerDown = (event: PointerEvent) => {
    const target = event.target as Element
    const outside = !panel.value?.contains(target) && !target.closest(KEEP_OPEN)
    pressed = outside ? { x: event.clientX, y: event.clientY } : null
}
// Kéo để di chuyển cây thì giữ nguyên, chỉ cú bấm tại chỗ mới đóng
const onPointerUp = (event: PointerEvent) => {
    if (pressed && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 6) emit('close')
    pressed = null
}
onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('pointerup', onPointerUp, true)
})
onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('pointerup', onPointerUp, true)
})

</script>

<template>
    <aside ref="panel" class="absolute inset-y-0 right-0 z-20 flex w-full max-w-sm flex-col border-l border-line bg-white shadow-2xl"
        :aria-label="t('treePlus.info')">
        <header class="flex items-start gap-3 border-b border-line p-4">
            <img :src="person.avatar" alt="" class="size-14 rounded-full object-cover" />
            <div class="min-w-0 flex-1">
                <h2 class="text-lg font-bold leading-snug text-ink">{{ person.personName }}</h2>
                <p class="text-sm text-ink-muted">
                    <template v-if="person.generation != null">{{ t('treePlus.generationShort', { n: person.generation }) }} · </template>
                    {{ t(person.lifeStatus === LIFE_STATUS.DECEASED ? 'treePlus.deceased' : 'treePlus.alive') }}
                    <template v-if="person.childType === RELATION_TYPE.ADOPTED_CHILD"> · {{ t('treePlus.adopted') }}</template>
                </p>
            </div>
            <AppIconButton :icon="X" :label="t('treePlus.close')" size="sm" @click="emit('close')" />
        </header>

        <div class="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            <div class="flex flex-wrap gap-2">
                <AppButton :icon="Crosshair" variant="secondary" size="sm" @click="emit('center')">{{ t('treePlus.showOnTree') }}</AppButton>
                <AppButton :icon="GitBranch" variant="secondary" size="sm" @click="emit('descendants')">{{ t('treePlus.viewDescendants') }}</AppButton>
                <AppButton :icon="Route" variant="secondary" size="sm" @click="emit('line')">{{ t('treePlus.viewLine') }}</AppButton>
                <AppButton v-if="children.length || collapsed" :icon="collapsed ? ChevronsUpDown : ChevronsDownUp" variant="secondary" size="sm"
                    @click="emit('toggleBranch')">
                    {{ t(collapsed ? 'treePlus.expand' : 'treePlus.collapse') }}
                </AppButton>
                <AppButton :icon="Printer" variant="secondary" size="sm" @click="emit('print')">{{ t('treePlus.printBranch') }}</AppButton>
                <AppButton :icon="MessagesSquare" variant="secondary" size="sm" @click="emit('kinship')">{{ t('treePlus.kinship') }}</AppButton>
                <AppButton :icon="UserRound" :variant="meId === person.id ? 'primary' : 'secondary'" size="sm" @click="emit('toggleMe')">
                    {{ t(meId === person.id ? 'treeTools.isMe' : 'treeTools.thisIsMe') }}
                </AppButton>
                <AppButton v-if="meId && meId !== person.id" :icon="MessageCircle" variant="secondary" size="sm" @click="emit('callMe')">
                    {{ t('treeTools.howICall') }}
                </AppButton>
            </div>

            <dl v-if="facts.length" class="grid grid-cols-[100px_1fr] gap-x-3 gap-y-1">
                <template v-for="[label, value] in facts" :key="label">
                    <dt class="text-ink-muted">{{ t(label as string) }}</dt>
                    <dd class="text-ink">{{ value }}</dd>
                </template>
            </dl>

            <section v-if="timeline.length > 1">
                <h3 class="font-bold text-ink">{{ t('treeTools.timeline') }}</h3>
                <ol class="ml-1.5 mt-1.5 border-l border-accent-line">
                    <li v-for="(item, index) in timeline" :key="index" class="relative pb-2 pl-4">
                        <span class="absolute -left-[4.5px] top-1.5 size-2 rounded-full bg-brand" />
                        <b class="tabular-nums text-ink">{{ item.year }}</b>
                        <span class="text-ink"> · {{ t(`treeTools.event.${item.type}`, { name: item.name ?? '' }) }}</span>
                        <span v-if="item.age !== null" class="text-ink-muted"> ({{ t('treeTools.age', { n: item.age }) }})</span>
                    </li>
                </ol>
            </section>

            <section v-if="person.biography">
                <h3 class="font-bold text-ink">{{ t('treePlus.bio') }}</h3>
                <p class="whitespace-pre-line text-ink">{{ person.biography }}</p>
            </section>

            <section>
                <h3 class="font-bold text-ink">{{ t('treePlus.parents') }}</h3>
                <p v-if="!parents.length" class="text-ink-muted">{{ t('treePlus.none') }}</p>
                <button v-for="p in parents" :key="p.id" type="button" class="block text-left text-brand underline" @click="emit('select', p.id)">
                    {{ p.personName }}
                </button>
            </section>

            <section>
                <h3 class="font-bold text-ink">{{ t('treePlus.partners') }}</h3>
                <p v-if="!partners.length" class="text-ink-muted">{{ t('treePlus.none') }}</p>
                <div v-for="p in partners" :key="p.id" class="flex items-center justify-between gap-2 py-0.5">
                    <button type="button" class="text-left text-brand underline" @click="emit('select', p.id)">{{ p.personName }}</button>
                    <select v-if="canRelate" class="app-control w-40" :value="relationOf(p.id)" :aria-label="t('treePlus.relationType')"
                        @change="emit('relation', p.id, Number(($event.target as HTMLSelectElement).value))">
                        <option v-for="(key, value) in relationLabels" :key="value" :value="Number(value)">{{ t(key) }}</option>
                    </select>
                    <span v-else class="text-ink-muted">{{ t(relationLabels[relationOf(p.id)]!) }}</span>
                </div>
            </section>

            <section>
                <h3 class="font-bold text-ink">{{ t('treePlus.children') }}<template v-if="children.length"> ({{ children.length }})</template></h3>
                <p v-if="!children.length" class="text-ink-muted">{{ t('treePlus.none') }}</p>
                <button v-for="c in children" :key="c.id" type="button" class="block text-left text-brand underline" @click="emit('select', c.id)">
                    {{ c.personName }}<template v-if="c.childType === RELATION_TYPE.ADOPTED_CHILD"> ({{ t('treePlus.adopted') }})</template>
                </button>
            </section>
            <slot />
        </div>

        <footer v-if="canWrite" class="flex flex-wrap gap-2 border-t border-line p-4">
            <AppButton :icon="Pencil" size="sm" @click="emit('edit')">{{ t('treePlus.edit') }}</AppButton>
            <AppButton :icon="UserPlus" variant="secondary" size="sm" @click="emit('addChild')">{{ t('treePlus.addChild') }}</AppButton>
            <AppButton :icon="Users" variant="secondary" size="sm" @click="emit('addChildren')">{{ t('treePlus.addChildren') }}</AppButton>
            <AppButton :icon="Heart" variant="secondary" size="sm" @click="emit('addPartner')">{{ t('treePlus.addPartner') }}</AppButton>
        </footer>
    </aside>
</template>
