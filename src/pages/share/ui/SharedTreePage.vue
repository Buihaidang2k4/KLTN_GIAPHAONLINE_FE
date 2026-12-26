<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import FamilyTree from '@balkangraph/familytree.js'
import { treeExtraService } from '@/shared/api/tree-extra.service'
import { registerTreeTemplates } from '@/pages/family/model/tree-node-templates'
import male from '@/assets/tree/male_default.jpg'
import female from '@/assets/tree/female_default.jpg'
import { t } from '@/shared/i18n'

/** Cây gia phả chỉ xem, mở bằng link chia sẻ, không cần đăng nhập. */
const route = useRoute()
const host = ref<HTMLElement | null>(null)
const familyName = ref('')
const state = ref<'loading' | 'ready' | 'invalid'>('loading')
let family: any = null

onMounted(async () => {
    try {
        const tree = await treeExtraService.publicTree(String(route.params.token))
        familyName.value = tree.familyName
        state.value = 'ready'
        await nextTick()
        registerTreeTemplates(FamilyTree, t('familyChart.generation'))
        family = new FamilyTree(host.value!, {
            template: 'john',
            nodeBinding: { field_0: 'personName', field_1: 'years', field_gen: 'generation', img_0: 'avatar' },
            tags: { NAM: { template: 'john' }, NU: { template: 'jane' } },
            enableSearch: false,
            nodeMenu: null,
            nodeMouseClick: (FamilyTree as any).action.none,
        } as any)
        family.load(tree.people.map((p: any) => ({
            id: p.id, fid: p.fid ?? null, mid: p.mid ?? null, pids: p.pids ?? [],
            personName: p.personName,
            generation: p.generation,
            years: [p.birthDate?.slice(0, 4), p.deathDate?.slice(0, 4)].filter(Boolean).join(' – '),
            avatar: p.avatarUrl || (p.gender === 'male' ? male : female),
            tags: [p.gender === 'male' ? 'NAM' : 'NU'],
        })))
    } catch {
        state.value = 'invalid'
    }
})
onBeforeUnmount(() => family?.destroy?.())
</script>

<template>
    <div class="flex h-screen flex-col bg-surface">
        <header class="border-b border-accent-line px-5 py-3">
            <h1 class="text-lg font-bold text-ink">{{ familyName || t('treeExtra.sharedTree') }}</h1>
            <p class="text-xs text-ink-muted">{{ t('treeExtra.readOnly') }}</p>
        </header>
        <p v-if="state !== 'ready'" class="p-10 text-center text-ink-muted">
            {{ t(state === 'loading' ? 'familyChart.drawing' : 'treeExtra.invalidLink') }}
        </p>
        <div v-show="state === 'ready'" ref="host" class="app-paper min-h-0 flex-1" />
    </div>
</template>

<style scoped>
/* Bản chỉ xem không có nút thao tác trên thẻ */
:deep(.menu-button),
:deep([data-ctrl-n-menu-id]) {
    display: none;
}
</style>
