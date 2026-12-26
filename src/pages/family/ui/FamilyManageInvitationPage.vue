<script setup lang="ts">
import AppSegmented from '@/shared/ui/AppSegmented.vue'
import { Inbox, Send } from 'lucide-vue-next'
import { computed, reactive, ref, toRef } from "vue"
import InvitationTable from "@/widgets/family-invitation/ui/InvitationTable.vue"
import {
  useAcceptInvitationMutation,
  useCancelInvitationMutation,
  useInvitationReceivedQuery,
  useInvitationSentQuery,
  useRejectInvitationMutation,
} from "@/entities/family-member/api/useFamilyInvitation"
import AppPagination from "@/shared/ui/AppPagination.vue"
import { t } from '@/shared/i18n'

const activeTab = ref<"received" | "sent">("sent")

const pagination = reactive({
  sent: { page: 0, size: 5 },
  received: { page: 0, size: 5 }
})

const params = computed(() => ({
  page: pagination[activeTab.value].page,
  size: pagination[activeTab.value].size
}))


const receivedQuery = useInvitationReceivedQuery(toRef(params))
const sentQuery = useInvitationSentQuery(toRef(params))

const acceptInvitation = useAcceptInvitationMutation();
const rejectInvitation = useRejectInvitationMutation();
const cancelInvitation = useCancelInvitationMutation();

const receivedItems = computed(
  () => receivedQuery.data.value?.data?.items ?? []
)

const sentItems = computed(
  () => sentQuery.data.value?.data?.items ?? []
)
const handleAccept = (token: string) => acceptInvitation.mutate(token)

const handleReject = (token: string) => rejectInvitation.mutate(token)

const handleCancel = (id: number) => cancelInvitation.mutate(id)

//  panagtion
const currentTotalPages = computed(() => {
  return activeTab.value === 'sent'
    ? (sentQuery.data.value?.data?.totalPages ?? 0)
    : (receivedQuery.data.value?.data?.totalPages ?? 0)
})

const currentPage = computed(() => pagination[activeTab.value].page)
const hasNextPage = computed(() => currentPage.value + 1 < currentTotalPages.value)
const hasPrevPage = computed(() => currentPage.value > 0)

const nextPage = () => { if (hasNextPage.value) pagination[activeTab.value].page++ }
const prevPage = () => { if (hasPrevPage.value) pagination[activeTab.value].page-- }

const invitationTabs = computed(() => [
  { value: 'sent' as const, label: t('familyManageInvitation.sentInvitations'), icon: Send, count: sentItems.value.length },
  { value: 'received' as const, label: t('familyManageInvitation.receivedInvitations'), icon: Inbox, count: receivedItems.value.length },
])
</script>

<template>
  <div class="min-h-screen bg-surface-muted">
    <div class="mx-auto w-full max-w-[1600px] px-3 py-5 sm:px-5 lg:px-8 xl:px-10">
      <!-- Tabs -->
      <div class="mb-5">
        <AppSegmented
            v-model="activeTab"
            :label="t('familyManageInvitation.invitationType')"
            :options="invitationTabs"
        />
      </div>

      <!-- Content -->
      <div class="rounded-2xl">
        <InvitationTable v-if="activeTab === 'received'" :title="t('familyManageInvitation.receivedInvitations')"
          :description="t('familyManageInvitation.invitationsYouHaveReceivedFrom')" :items="receivedItems"
          :loading="receivedQuery.isLoading.value" mode="received" @accept="handleAccept" @reject="handleReject" />

        <InvitationTable v-else :title="t('familyManageInvitation.sentInvitations')" :description="t('familyManageInvitation.invitationsYouHaveSent')"
          :items="sentItems" :loading="sentQuery.isLoading.value" mode="sent" @cancel="handleCancel" />
      </div>
      <!-- panagtion -->
      <div class="flex justify-end">
        <AppPagination :page="currentPage" :total-pages="currentTotalPages" :has-next="hasNextPage"
          :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
      </div>
    </div>
  </div>
</template>

