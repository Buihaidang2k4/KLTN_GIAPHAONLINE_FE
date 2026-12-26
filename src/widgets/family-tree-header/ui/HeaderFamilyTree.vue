<script setup lang="ts">
import { ClipboardCheck, Home, Map as MapIcon, Maximize, Printer, RotateCcw, Rows3, Search, UserRound, Wrench, X } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref } from "vue";
import { t } from '@/shared/i18n'

interface Props {
  isMiniMap: boolean;
  horizontal: boolean;
  hasMe: boolean;
  searchSuggestions: any[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: "toggleMiniMap"): void;
  (e: "resetView"): void;
  (e: "goToRoot"): void;
  (e: "search", query: string): void;
  (e: "clearSearch"): void;
  (e: "selectSuggestion", member: any): void;
  (e: "print"): void;
  (e: "fullscreen"): void;
  (e: "rotate"): void;
  (e: "insights"): void;
  (e: "findMe"): void;
  (e: "tools"): void;
}>();

const searchQuery = defineModel<string>({ default: "" });
const searchInputRef = ref<HTMLInputElement | null>(null);

const onSearch = () => {
  emit("search", searchQuery.value);
};

const onClearSearch = () => {
  searchQuery.value = "";
  emit("clearSearch");
  searchInputRef.value?.focus();
};

const onSelectSuggestion = (member: any) => {
  searchQuery.value = member.personName;
  emit("selectSuggestion", member);
};


</script>

<template>
  <header
    class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-gradient-to-r from-amber-50 via-white to-amber-50 px-2 py-2 shadow-sm sm:px-5 sm:py-2.5">
    <!-- Bên trái: nút quay lại + tên trang -->
    <div class="flex items-center gap-3">
      <RouterLink to="/family/trees"
        class="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-sm font-medium text-amber-800 shadow-sm transition cursor-pointer hover:bg-amber-50 hover:border-amber-300">
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
        {{ t('common.back') }}
      </RouterLink>
      <div class="hidden h-6 w-px bg-amber-200 sm:block"></div>
      <div class="hidden items-center gap-2 sm:flex">
        <svg class="h-5 w-5 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <span class="text-sm font-semibold text-amber-900 tracking-wide">{{ t('headerFamilyTree.familyTree') }}</span>
      </div>
    </div>

    <!-- Bên phải: thanh công cụ + tìm kiếm -->
    <div class="flex flex-wrap items-center gap-2">
      <!-- Bộ lọc của cây do trang truyền vào -->
      <slot name="filters" />

      <div class="flex items-center gap-1">
        <AppButton v-if="hasMe" :icon="UserRound" variant="secondary" size="sm" @click="emit('findMe')">{{ t('treeTools.findMe') }}</AppButton>
        <AppIconButton :icon="Wrench" :label="t('treeExtra.tools')" size="sm" @click="emit('tools')" />
        <AppIconButton :icon="ClipboardCheck" :label="t('treeTools.insights')" size="sm" @click="emit('insights')" />
        <AppIconButton :icon="Rows3" :label="t(horizontal ? 'treeTools.vertical' : 'treeTools.horizontal')" size="sm" @click="emit('rotate')" />
        <AppIconButton :icon="Maximize" :label="t('treeTools.fullscreen')" size="sm" @click="emit('fullscreen')" />
      </div>

      <!-- Nhóm nút chức năng -->
      <div class="flex flex-wrap items-center gap-1 rounded-lg border border-amber-100 bg-white p-1 shadow-sm">
        <AppButton :variant="isMiniMap ? 'primary' : 'secondary'" :icon="MapIcon" size="sm" @click="emit('toggleMiniMap')">
            {{ isMiniMap ? t('headerFamilyTree.hideMap') : t('headerFamilyTree.showMap') }}
        </AppButton>
        <div class="h-4 w-px bg-slate-200"></div>
        <AppButton :icon="RotateCcw" variant="secondary" size="sm" @click="emit('resetView')">
            {{ t('headerFamilyTree.reset') }}
        </AppButton>
        <div class="h-4 w-px bg-slate-200"></div>
        <AppButton :icon="Home" variant="secondary" size="sm" @click="emit('goToRoot')">
            {{ t('headerFamilyTree.goToRoot') }}
        </AppButton>
        <div class="h-4 w-px bg-slate-200"></div>
        <AppButton :icon="Printer" size="sm" @click="emit('print')">
            {{ t('printTree.button') }}
        </AppButton>
      </div>
    </div>

    <!-- Ô tìm kiếm -->
    <div class="relative flex items-center gap-1.5">
      <div class="relative">
        <svg class="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input v-model="searchQuery" ref="searchInputRef" type="text" :placeholder="t('headerFamilyTree.searchMembers')"
          class="app-control w-52 pl-8"
          @keyup.enter="onSearch" />
        <AppIconButton
            :icon="X"
            :label="t('headerFamilyTree.clearKeyword')"
            size="sm"
            class="absolute right-2 top-1/2"
            v-if="searchQuery"
            @click="onClearSearch" />
      </div>
      <AppButton :icon="Search" size="sm" @click="onSearch">
          {{ t('familyManageMembers.search') }}
      </AppButton>

      <!-- Dropdown gợi ý -->
      <div v-if="searchSuggestions.length"
        class="absolute left-0 top-full z-30 mt-1.5 max-h-80 w-72 overflow-y-auto rounded-xl border border-amber-100 bg-white shadow-lg">
        <div v-for="member in searchSuggestions" :key="member.id" @click="onSelectSuggestion(member)"
          class="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm transition hover:bg-amber-50">
          <img :src="member.avatar" class="h-7 w-7 rounded-full object-cover ring-1 ring-amber-200"
            @error="($event.target as HTMLImageElement).style.display = 'none'" />
          <span class="min-w-0"><span class="block truncate text-sm font-medium text-slate-700">{{ member.personName }}</span><span class="block text-xs text-slate-500">{{ member.hint }}</span></span>
        </div>
      </div>
    </div>
  </header>
</template>
