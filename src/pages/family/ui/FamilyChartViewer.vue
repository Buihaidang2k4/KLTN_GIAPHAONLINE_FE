<script setup lang="ts">
import PrintTreeModal from '@/pages/family/ui/PrintTreeModal.vue'
import { useFamilyCategoryQuery } from '@/entities/family/api/useFamilyCategory'
import { treeMenuIcons } from '@/pages/family/model/tree-node-menu'
import '@/pages/family/model/tree-node-menu.css'
import { registerTreeTemplates } from '@/pages/family/model/tree-node-templates'
import { LIFE_STATUS, RELATION_TYPE } from '@/shared/constants/type.constants'
import { UserPlus, RefreshCw } from 'lucide-vue-next'
import AppButton from '@/shared/ui/AppButton.vue'
import { ref, onMounted, onBeforeUnmount, computed, watch, nextTick } from "vue";
import FamilyTree from "@balkangraph/familytree.js";
import bg_familytree from "@/assets/images/bg_gia_pha_co.svg";
import { notify } from "@/shared/utils/notify";
import { useFamilyStore } from "@/entities/family/model/useFamilyStore";
import AddSiblingsModal from "@/features/family-tree-edit/ui/AddSiblingsModal.vue";
import HeaderFamilyTree from "@/widgets/family-tree-header/ui/HeaderFamilyTree.vue";
import { useRoute, useRouter } from "vue-router";
import { daysUntil, lineOf, normalizeText, visibleNodes } from "@/pages/family/model/tree/graph";
import { matchesHighlight, MEMORIAL_WINDOW_DAYS, type Highlight } from "@/pages/family/model/tree/highlight";
import PersonPanel from "@/pages/family/ui/tree/PersonPanel.vue";
import TreeInsightsModal from "@/pages/family/ui/tree/TreeInsightsModal.vue";
import TreeToolsModal from "@/pages/family/ui/tree/TreeToolsModal.vue";
import PersonExtras from "@/pages/family/ui/tree/PersonExtras.vue";
import BulkChildrenModal from "@/pages/family/ui/tree/BulkChildrenModal.vue";
import TreeToolbar from "@/pages/family/ui/tree/TreeToolbar.vue";
import TreeKinshipModal from "@/pages/family/ui/tree/TreeKinshipModal.vue";
import { pruneLayoutCache, resetLayoutCache } from "@/pages/family/model/tree/layout-cache";
import type { ChildrenReq } from "@/shared/types/family/family-tree.types";
import {
  useAddChildMutation,
  useAddChildrenMutation,
  useUpdateRelationshipMutation,
  useAddPartnerMutation,
  useAddRootMutation,
  useCreatePersonMutation,
  useDeletePersonMutation,
  useFamilyTreeQuery,
  useUpdatePersonMutation,
} from "@/entities/family-tree/api/useFamilyTree";
import male_default from "@/assets/tree/male_default.jpg";
import female_default from "@/assets/tree/female_default.jpg";
import { formatDate } from "@/shared/utils/format-date";
import type { PersonReq } from "@/shared/types/family/family-tree.types";
import AddChildrenModal from "@/features/family-tree-edit/ui/AddChildrenModal.vue";
import AddFistPersonModal from "@/features/family-tree-edit/ui/AddFirstPersonModal.vue";
import AddPartnerModel from "@/features/family-tree-edit/ui/AddPartnerModal.vue";
import EditPersonModal from "@/features/family-tree-edit/ui/EditPersonModal.vue";
import { useFamilyPermissions } from "@/entities/family/model/useFamilyPermissions";
import { useFamilySubscriptionStore } from "@/entities/subscription/model/useFamilySubscriptionStore";
import { useConfirmDialog } from "@/shared/composables/useConfirmDialog";
import ConfirmForm from "@/shared/ui/ConfirmForm.vue";
import { t } from '@/shared/i18n'

const iconMenu = treeMenuIcons;

const route = useRoute();
const bgImageStyle = computed(() => `url(${bg_familytree})`);

const treeRef = ref<HTMLDivElement | null>(null);
const selectedMember = ref<any>(null);
let family: any = null;
const isMiniMap = ref<boolean>(false);
const categoryId = computed(() => Number(route.query.categoryId));

// data
const {
  data: familyTreeData,
  refetch: refetchFamilyTree,
  isLoading: isLoadingFamilyTree,
} = useFamilyTreeQuery(categoryId);
const safeFamilyTrees = computed(() => familyTreeData.value?.data || []);

/** Dòng năm sinh - năm mất trên thẻ; không có ngày nào thì để trống. */
function lifeSpanOf(birth?: string, death?: string) {
  const year = (date?: string) => date?.match(/\d{4}/)?.[0];
  if (year(death)) return `${year(birth) ?? "?"} – ${year(death)}`;
  return year(birth) ? t('familyChart.bornIn', { year: year(birth) }) : "";
}

// ==================== TRẠNG THÁI XEM, lưu trên URL để tải lại hoặc gửi link vẫn giữ ====================
const router = useRouter();
const queryId = (key: string) => computed(() => Number(route.query[key]) || null);
const viewRootId = queryId("view");
const lineId = queryId("line");
const panelId = queryId("person");
const maxGenerations = computed(() => Number(route.query.gens) || 0);
const highlight = computed(() => String(route.query.hl ?? "") as Highlight);

const setQuery = (patch: Record<string, string | number | null>) => {
  const query: Record<string, any> = { ...route.query };
  for (const [key, value] of Object.entries(patch)) {
    if (value) query[key] = String(value);
    else delete query[key];
  }
  return router.replace({ query });
};

const collapsed = ref(new Set<number>());
watch(categoryId, () => (collapsed.value = new Set()));

/** Nhãn phụ trên thẻ: đã mất, sắp giỗ, con nuôi, đã ly hôn. */
function badgeOf(node: any) {
  const labels: string[] = [];
  if (node.lifeStatus === LIFE_STATUS.DECEASED) labels.push(t('familyChart.deceased'));
  const days = daysUntil(node.memorialDate);
  if (days !== null && days <= MEMORIAL_WINDOW_DAYS) {
    labels.push(days === 0 ? t('treePlus.memorialToday') : t('treePlus.memorialIn', { n: days }));
  }
  if (node.childType === RELATION_TYPE.ADOPTED_CHILD) labels.push(t('treePlus.adopted'));
  if (node.relations?.some((r: any) => r.relationType === RELATION_TYPE.DIVORCED)) labels.push(t('treePlus.divorced'));
  return labels.join(" · ");
}

// Chuẩn hóa dữ liệu từ API về format FamilyTree
const processedFamilyData = computed(() => {
  return safeFamilyTrees.value.map((node: any) => {
    const defaultAvatar = node.gender === "male" ? male_default : female_default;
    return {
      ...node,
      fid: node.fid || null,
      mid: node.mid || null,
      pids: node.pids || [],
      childs: node.childs || [],
      deathDate: formatDate(node.deathDate),
      birthDate: formatDate(node.birthDate),
      lifeSpan: lifeSpanOf(formatDate(node.birthDate), formatDate(node.deathDate)) || t('familyChart.unknownYears'),
      deceasedLabel: badgeOf(node),
      avatar: node.avatarUrl || defaultAvatar,
      tags: node.gender === "male" ? ["NAM"] : ["NU"],
    };
  });
});

const nodeById = computed(() => new Map<number, any>(processedFamilyData.value.map((n: any) => [n.id, n])));
const nameOf = (id: number | null) => (id ? nodeById.value.get(id)?.personName ?? "" : "");

// Dữ liệu đang hiển thị: xem đời sau, giới hạn số đời, thu gọn nhánh
const displayFamilyData = computed(() =>
  visibleNodes<any>(processedFamilyData.value, {
    rootId: viewRootId.value,
    maxGenerations: maxGenerations.value,
    collapsed: collapsed.value,
  }),
);

const generationCount = computed(() => {
  const values = processedFamilyData.value.map((n: any) => n.generation).filter((g: any) => g != null);
  return values.length ? Math.max(...values) - Math.min(...values) + 1 : 0;
});

function mainRootOf(nodes: any[]): number | null {
  if (viewRootId.value !== null && nodes.some((n) => n.id === viewRootId.value)) return viewRootId.value;
  const noParentNodes = nodes.filter((n) => !n.fid && !n.mid);
  const root =
    noParentNodes.find((n) => n.gender === "male" && n.isInFamily === true) ||
    noParentNodes.find((n) => n.isInFamily === true) ||
    noParentNodes[0] ||
    nodes[0];
  return root?.id ?? null;
}

// ==================== TIỆN ÍCH XEM CÂY ====================
const isInsightsOpen = ref(false);
const isToolsOpen = ref(false);
const isHorizontal = ref(localStorage.getItem('tree-horizontal') === '1');

function orientationOf(horizontal: boolean) {
  const options = (FamilyTree as any).orientation;
  return horizontal ? options.left : options.top;
}

function toggleOrientation() {
  isHorizontal.value = !isHorizontal.value;
  localStorage.setItem('tree-horizontal', isHorizontal.value ? '1' : '0');
  if (!family) return;
  // Thư viện giữ nguyên bố cục đã tính, phải dựng lại cây thì hướng mới có tác dụng
  family.destroy();
  treeRef.value!.innerHTML = '';
  createTree();
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}

// "Tôi là ai": ghi nhớ trên máy này theo từng cây
const meKey = computed(() => `tree-me-${categoryId.value}`);
const meId = ref<number | null>(null);
watch(meKey, (key) => (meId.value = Number(localStorage.getItem(key)) || null), { immediate: true });

function toggleMe(id: number) {
  meId.value = meId.value === id ? null : id;
  if (meId.value) localStorage.setItem(meKey.value, String(id));
  else localStorage.removeItem(meKey.value);
}

async function openFromInsights(id: number) {
  isInsightsOpen.value = false;
  await nextTick();
  selectPerson(id);
}

// ==================== KHỞI TẠO FAMILY TREE ====================
onMounted(async () => {


  // Đảm bảo DOM đã render xong 
  await nextTick();
  setTimeout(createTree, 0);
});

function createTree() {
    if (treeRef.value) {
      registerTreeTemplates(FamilyTree, t('familyChart.generation'));

      family = new FamilyTree(treeRef.value, {
        orientation: orientationOf(isHorizontal.value),
        template: "john",
        nodeBinding: {
          field_0: "personName",
          field_1: "lifeSpan",
          field_2: "deceasedLabel",
          field_gen: "generation",
          img_0: "avatar",
        },
        tags: {
          NAM: { template: "john" },
          NU: { template: "jane" },
        },
        nodeMenu: {
          addSiblings: {
            text: t('addSiblings.addFirstGeneration'),
            icon: iconMenu.addSiblings,
            onClick: handleAddSiblingOpen,
          },
          addPartner: {
            text: t('familyChartViewer.addSpouse'),
            icon: iconMenu.addPartner,
            onClick: handleAddPartner,
          },
          addChildren: {
            text: t('familyChartViewer.addChild'),
            icon: iconMenu.addChildren,
            onClick: handleClickAddChildren,
          },
          viewChildren: {
            text: t('familyChartViewer.viewDescendants'),
            icon: iconMenu.viewChildren,
            onClick: handleViewChildren,
          },
          rootFocus: {
            text: t('familyChartViewer.backToRoot'),
            icon: iconMenu.rootFocus,
            onClick: handleRootFocus,
          },
          editNode: {
            text: t('familyChartViewer.edit'),
            icon: iconMenu.edit,
            onClick: handleEditNode,
          },
          removeNode: {
            text: t('familyChartViewer.deleteMember'),
            icon: iconMenu.remove,
            onClick: handleRemoveNode,
          },
        },
        menu: {
          print: {
            text: t('printTree.button'),
            icon: FamilyTree.icon.pdf(24, 24, "#7A7A7A"),
            onClick: openPrint,
          },
        },
        nodeMouseClick: (FamilyTree as any).action.none,
        nodeMenuButton: ".menu-button",
        editForm: false,
        mouseScrool: (FamilyTree as any).action.zoom,
        layout: FamilyTree.layout.normal,
        siblingSeparation: 70,
        levelSeparation: 200,
        partnerChildrenSplitSeparation: 100,
        partnerNodeSeparation: 20,
        subtreeSeparation: 170,
        polygamy: true,
        enableSearch: true,
        showLevelLines: true,
        searchFields: ["personName"],
        searchDisplayField: "personName",
        searchFieldsHighlight: { stroke: "red", strokeWidth: 5 },
        searchFieldsWeight: { Name: 100 },
        align: FamilyTree.align.center,
        padding: 100,
        scaleInitial: 1,
        scaleMax: 10,
        zoom: { speed: 130, smooth: 10 },
        expandAll: true,
        nodeCircleMenu: true,
        miniMap: isMiniMap.value,
      } as any);

      // config menu by permission
      family.nodeMenuUI.on("show", (_sender: any, args: any) => {
        const nodeId = args.firstNodeId ?? args.nodeId;
        const node = nodeId != null ? family.get(nodeId) : null;
        if (!node || !args.menu) return;
        const isMale = node.gender === "male" || (Array.isArray(node.tags) && node.tags.includes("NAM"));
        if (args.menu.addPartner) {
          args.menu.addPartner.text = isMale ? t('familyChartViewer.addSpouse') : t('familyChartViewer.addHusband');
        }
      });


      // Bấm vào thẻ thì mở bảng thông tin; menu thao tác vẫn ở nút bánh răng
      family.on("click", (_sender: any, args: any) => {
        setQuery({ person: args.node.id });
        return false;
      });

      // Thư viện không gọi callback của load(), chỉ báo vẽ xong qua sự kiện này
      family.on("redraw", onDrawn);

      // Nạp dữ liệu ban đầu
      renderTree();
    }
}

// Thư viện không báo lỗi khi máy chủ bố cục không trả lời, nên tự canh giờ
const DRAW_TIMEOUT_MS = 8000;
const drawing = ref(false);
const drawFailed = ref(false);
let drawTimer: number | undefined;
let retried = false;
let afterDraw: (() => void) | null = null;

function onDrawn() {
  window.clearTimeout(drawTimer);
  drawing.value = false;
  drawFailed.value = false;
  retried = false;
  const task = afterDraw;
  afterDraw = null;
  task?.();
}

/** Thư viện văng lỗi khi huỷ một cây chưa vẽ xong, lỗi đó làm kẹt việc chuyển trang nên phải chặn. */
function destroyTree() {
  try {
    family?.destroy?.();
  } catch (error) {
    console.warn(error);
  }
  family = null;
}

/** Dựng lại từ đầu sau khi quên máy chủ cũ. */
function rebuildTree() {
  resetLayoutCache();
  destroyTree();
  drawnKey = "";
  if (treeRef.value) treeRef.value.innerHTML = "";
  createTree();
}

function retryDraw() {
  retried = false;
  drawFailed.value = false;
  rebuildTree();
}

function watchDraw() {
  window.clearTimeout(drawTimer);
  drawing.value = true;
  drawFailed.value = false;
  drawTimer = window.setTimeout(() => {
    if (!retried) {
      retried = true;
      rebuildTree();
      return;
    }
    drawing.value = false;
    drawFailed.value = true;
  }, DRAW_TIMEOUT_MS);
}

/** Người cần đưa vào giữa sau lần vẽ kế tiếp. */
let pendingFocus: number | null = null;
let drawnKey = "";

/**
 * Vẽ lại cây. Chỉ dữ liệu đổi (thêm, sửa, xoá) thì giữ nguyên vị trí và mức thu phóng đang xem;
 * đổi chế độ xem thì để thư viện căn lại.
 */
function renderTree() {
  if (!family || !displayFamilyData.value.length) return;
  const key = [categoryId.value, viewRootId.value, maxGenerations.value, [...collapsed.value]].join("|");
  const box = key === drawnKey ? family.getViewBox() : null;
  drawnKey = key;

  pruneLayoutCache();
  watchDraw();
  const root = mainRootOf(displayFamilyData.value);
  family.config.roots = root ? [root] : [];
  // Thư viện tự ghi thêm vào dữ liệu được nạp nên đưa cho nó một bản sao
  afterDraw = () => {
    if (box) family.setViewBox(box);
    if (pendingFocus && displayFamilyData.value.some((n: any) => n.id === pendingFocus)) {
      const id = pendingFocus;
      pendingFocus = null;
      focusNode(id);
    }
  };
  family.load(structuredClone(JSON.parse(JSON.stringify(displayFamilyData.value))));
}

watch(displayFamilyData, renderTree);
onBeforeUnmount(() => {
  window.clearTimeout(drawTimer);
  destroyTree();
});

/** Đưa một người vào giữa màn hình; nếu đang bị ẩn bởi bộ lọc thì bỏ lọc trước. */
function focusNode(id: number) {
  if (!family) return;
  if (!displayFamilyData.value.some((n: any) => n.id === id)) {
    pendingFocus = id;
    collapsed.value = new Set();
    setQuery({ view: null, gens: null });
    return;
  }
  family.center(id);
}

// =========== check role ================
const familyStore = useFamilyStore();
const familyId = computed(() => familyStore.currentFamilyId);
const { canWriteNode, canDeleteNode, canManageRelationship, canWriteFamily, withPermission } = useFamilyPermissions(familyId);
// check quota
const subStore = useFamilySubscriptionStore();

const {
  show: showConfirm,
  isLoading: isConfirmLoading,
  title: confirmTitle,
  description: confirmDescription,
  confirmText,
  cancelText,
  variant: confirmVariant,
  askConfirm,
  onConfirm: onConfirmDialog,
  onClose: onCloseConfirm,
} = useConfirmDialog();

// ================== ACTION RootFocus ====================
const handleRootFocus = () => {
  if (!family) return;
  const targetId = mainRootOf(displayFamilyData.value);
  if (targetId) {
    family.center(targetId, { ripple: true, zoomState: 1.5, slow: true });
  }
};

// =============== ACTION AddFirstNode =====================
const isModalAddFirstNodeOpen = ref<boolean>(false);
const isEmpty = computed(() => processedFamilyData.value.length === 0);
const createFirstPersonMutation = useCreatePersonMutation();

const handleAddFirstNodeOpen = withPermission(canWriteNode, () => {
  if (!subStore.guardAddPerson()) return;

  if (isEmpty.value) isModalAddFirstNodeOpen.value = true;
});

const onCreateRootPerson = async (formData: PersonReq) => {
  try {
    await createFirstPersonMutation.mutateAsync(
      { categoryId: categoryId.value, data: formData },
      {
        onSuccess: () => {
          isModalAddFirstNodeOpen.value = false;
          notify.success(t('notify.info'), t('familyChartViewer.rootMemberCreated'));
          refetchFamilyTree();
        },
        onError: () => {
          notify.error(t('notify.info'), t('familyChartViewer.couldNotCreateTheRoot'));
        },
      }
    );
  } catch (error) {
    console.error("Tạo node gốc thất bại", error);
  }
};

// ================== ACTION AddSiblings (Đời đầu ) ====================
const isModalAddSiblingOpen = ref<boolean>(false);
const addRootPersonMutation = useAddRootMutation();

const handleAddSiblingOpen = withPermission(canWriteNode, (nodeId: any) => {
  if (!subStore.guardAddPerson()) return;

  const rawData = family.get(nodeId);

  // check can add sibling
  const isRoot = rawData?.fid === null && rawData?.mid === null && rawData?.isInFamily === true;
  if (!isRoot) {
    notify.warning(t('notify.info'), t('familyChartViewer.onlyARootMemberCan'));
    return;
  }


  if (rawData) {
    selectedMember.value = structuredClone(rawData);
    isModalAddSiblingOpen.value = true;
  }
});

const onAddSiblingPerson = async (formData: PersonReq) => {
  try {
    await addRootPersonMutation.mutateAsync(
      { personId: selectedMember.value.id, data: formData },
      {
        onSuccess: () => {
          isModalAddSiblingOpen.value = false;
          notify.success(t('notify.info'), t('familyChartViewer.firstGenerationAdded'));
          refetchFamilyTree();
        },
        onError: () => {
          notify.error(t('notify.info'), t('familyChartViewer.couldNotAddTheFirst'));
        },
      }
    );
  } catch (error) {
    console.error("Lỗi khi thêm đời đầu:", error);
  }
};

// ================== ACTION AddChildren ====================
const isModalAddChildrenOpen = ref<boolean>(false);
const createChildrenMutation = useAddChildMutation();

const handleClickAddChildren = withPermission(canWriteNode, (nodeId: any) => {
  if (!subStore.guardAddPerson()) return;

  const rawData = family.get(nodeId);
  if (rawData) {
    selectedMember.value = structuredClone(rawData);
    isModalAddChildrenOpen.value = true;
  }
});

const onAddChildPerson = (updatedData: any) => {
  if (family && updatedData) {
    try {
      createChildrenMutation.mutateAsync(
        { personId: selectedMember.value.id, data: updatedData },
        {
          onSuccess: (res: any) => {
            isModalAddChildrenOpen.value = false;
            selectedMember.value = null;
            notify.success(t('notify.info'), t('familyChartViewer.childAdded'));
            pendingFocus = res?.data?.id ?? null;
            refetchFamilyTree();
          },
          onError: () => {
            isModalAddChildrenOpen.value = false;
            selectedMember.value = null;
            notify.error(t('notify.info'), t('familyChartViewer.couldNotAddTheChild'));
          },
        }
      );
    } catch (error) {
      console.error("Lỗi khi cập nhật node vào FamilyTree:", error);
    }
  }
};

// ================== ACTION AddPartner ====================
const isModelAddPartnerOpen = ref<boolean>(false);
const addPartnerMutation = useAddPartnerMutation();

const handleAddPartner = withPermission(canWriteNode, (nodeId: any) => {
  if (!subStore.guardAddPerson()) return;

  const rawData = family.get(nodeId);
  if (rawData) {
    selectedMember.value = structuredClone(rawData);
    isModelAddPartnerOpen.value = true;
  }
});

const onAddPartnerPerson = async (formData: PersonReq) => {
  try {
    await addPartnerMutation.mutateAsync(
      { personId: selectedMember.value.id, data: formData },
      {
        onSuccess: () => {
          isModelAddPartnerOpen.value = false;
          selectedMember.value = null;
          notify.success(t('notify.info'), t('familyChartViewer.spouseAdded'));
          refetchFamilyTree();
        },
        onError: () => {
          notify.error(t('notify.info'), t('familyChartViewer.couldNotAddTheSpouse'));
        },
      }
    );
  } catch (error) {
    console.error("Lỗi khi thêm hôn phối:", error);
  }
};

// ================== ACTION ViewChildren ====================
const handleViewChildren = (nodeId: any) => {
  const rawData = family.get(nodeId);
  if (rawData) {
    selectedMember.value = structuredClone(rawData);
    pendingFocus = rawData.id;
    setQuery({ view: rawData.id });
  }
};

// ================== ACTION EditNode ====================
const isModalUpdateChildrenOpen = ref<boolean>(false);
const updatePersonMutation = useUpdatePersonMutation();

const handleEditNode = withPermission(canWriteNode, (nodeId: any) => {
  const rawData = family.get(nodeId);
  if (rawData) {
    selectedMember.value = structuredClone(rawData);
    isModalUpdateChildrenOpen.value = true;
  }
});

const onEditNode = async (FormData: PersonReq) => {
  try {
    await updatePersonMutation.mutateAsync(
      { personId: selectedMember.value.id, data: FormData },
      {
        onSuccess: () => {
          isModalUpdateChildrenOpen.value = false;
          selectedMember.value = null;
          notify.success(t('notify.info'), t('familyChartViewer.memberUpdated'));

          refetchFamilyTree();
        },
        onError: () => {
          notify.error(t('notify.info'), t('familyChartViewer.couldNotUpdateTheMember'));
        },
      }
    );
  } catch (error) {
    console.error("Lỗi khi cập nhật thành viên:", error);
  }
};

// ================== ACTION RemoveNode ====================
const deletePersonMutation = useDeletePersonMutation();

const handleRemoveNode = withPermission(canDeleteNode, async (nodeId: any) => {
  const rawData = family.get(nodeId);
  if (!rawData) return;
  const ok = await askConfirm({
    title: t('common.confirmDeletion'),
    description: t('familyChartViewer.doYouWantToDelete'),
    confirmText: t('common.delete'),
    variant: 'danger',
  });
  if (!ok) return;
  deletePersonMutation.mutate(rawData.id, {
    onSuccess: () => {
      notify.success(t('notify.info'), t('familyChartViewer.memberDeleted'));
      refetchFamilyTree();
    },
    onError: () => notify.error(t('notify.info'), t('familyChartViewer.theMemberMustNotHave')),
  });
});

// ------------------- Tìm kiếm -------------------
const searchQuery = ref("");
let matchCursor = -1;

const matches = computed(() => {
  const term = normalizeText(searchQuery.value ?? "");
  if (!term) return [];
  return processedFamilyData.value.filter((n: any) => normalizeText(n.personName ?? "").includes(term));
});
watch(searchQuery, () => (matchCursor = -1));

/** Dòng phụ để phân biệt người trùng tên. */
function hintOf(node: any) {
  const parts: string[] = [];
  if (node.generation != null) parts.push(t('treePlus.generationShort', { n: node.generation }));
  const father = nameOf(node.fid);
  const mother = nameOf(node.mid);
  const partner = nameOf(node.pids?.[0] ?? null);
  if (father) parts.push(t('treePlus.fatherOf', { name: father }));
  else if (mother) parts.push(t('treePlus.motherOf', { name: mother }));
  else if (partner) parts.push(t('treePlus.partnerOf', { name: partner }));
  return parts.join(" · ");
}

const searchSuggestions = computed(() => matches.value.slice(0, 8).map((n: any) => ({ ...n, hint: hintOf(n) })));

const handleSearch = () => {
  if (!searchQuery.value?.trim()) return;
  if (!matches.value.length) {
    notify.error(t('familyChartViewer.memberNotFound'));
    return;
  }
  matchCursor = (matchCursor + 1) % matches.value.length;
  const found = matches.value[matchCursor]!;
  if (matches.value.length > 1) {
    notify.info(found.personName, t('treePlus.sameName', { n: matchCursor + 1, total: matches.value.length }));
  }
  selectPerson(found.id);
};

const selectSuggestion = (member: any) => selectPerson(member.id);

const clearSearch = () => {
  searchQuery.value = "";
};

// ------------------- Bảng thông tin -------------------
const panelPerson = computed(() => (panelId.value ? nodeById.value.get(panelId.value) : null));

function selectPerson(id: number) {
  setQuery({ person: id });
  focusNode(id);
}

const toggleBranch = (id: number) => {
  const next = new Set(collapsed.value);
  if (!next.delete(id)) next.add(id);
  pendingFocus = id;
  collapsed.value = next;
};

/** Mở hộp thoại in cho riêng nhánh của người đang xem. */
const printBranch = async (id: number) => {
  pendingFocus = id;
  await setQuery({ view: id, person: null });
  openPrint();
};

const updateRelationshipMutation = useUpdateRelationshipMutation();
const changeRelation = withPermission(canManageRelationship, (partnerId: number, relationType: number) => {
  updateRelationshipMutation.mutate(
    { personId: panelId.value!, partnerId, relationType },
    { onSuccess: () => { notify.success(t('treePlus.relationSaved')); refetchFamilyTree(); } },
  );
});

// ------------------- Thêm nhiều con -------------------
const bulkParentId = ref<number | null>(null);
const bulkParent = computed(() => (bulkParentId.value ? nodeById.value.get(bulkParentId.value) : null));
const bulkPartners = computed(() => (bulkParent.value?.pids ?? []).map((id: number) => nodeById.value.get(id)).filter(Boolean));
const addChildrenMutation = useAddChildrenMutation();

const openBulk = withPermission(canWriteNode, (id: number) => {
  if (!subStore.guardAddPerson()) return;
  bulkParentId.value = id;
});

const saveBulk = (data: ChildrenReq) => {
  addChildrenMutation.mutate(
    { personId: bulkParentId.value!, data },
    {
      onSuccess: (res) => {
        notify.success(t('treePlus.added', { n: res.data?.length ?? 0 }));
        pendingFocus = res.data?.[0] ?? null;
        bulkParentId.value = null;
        refetchFamilyTree();
      },
    },
  );
};

// ------------------- Xưng hô: chọn hai người trong hộp thoại -------------------
/** null là đang đóng; hai id là người được chọn sẵn. */
const kinshipPick = ref<{ from: number | null; to: number | null } | null>(null);
const openKinship = (from: number | null = null, to: number | null = null) => (kinshipPick.value = { from, to });
watch(categoryId, () => (kinshipPick.value = null));

// ------------------- Trực hệ -------------------
const showLine = (id: number) => {
  pendingFocus = id;
  collapsed.value = new Set();
  setQuery({ line: id, view: null, gens: null, person: null });
};

/** Những người được làm nổi; null là không làm mờ ai. */
const emphasized = computed<number[] | null>(() => {
  if (lineId.value) return [...lineOf(processedFamilyData.value, lineId.value)];
  if (highlight.value) {
    return processedFamilyData.value.filter((n: any) => matchesHighlight(n, highlight.value)).map((n: any) => n.id);
  }
  if (searchQuery.value?.trim()) return matches.value.map((n: any) => n.id);
  return null;
});

/** Làm nổi bằng CSS sinh động để còn nguyên sau mỗi lần thư viện vẽ lại, và không dính vào bản in. */
const emphasisStyle = document.createElement("style");
document.head.appendChild(emphasisStyle);
onBeforeUnmount(() => emphasisStyle.remove());
watch(
  [emphasized, panelId, processedFamilyData],
  () => {
    const rules: string[] = [];
    // Con nuôi và cặp đã ly hôn vẽ bằng nét đứt
    const dashed = processedFamilyData.value.flatMap((n: any) => [
      ...(n.childType === RELATION_TYPE.ADOPTED_CHILD ? [n.fid, n.mid].filter(Boolean).map((p: number) => `[${p}][${n.id}]`) : []),
      ...(n.relations ?? []).filter((r: any) => r.relationType === RELATION_TYPE.DIVORCED).map((r: any) => `[${n.id}][${r.partnerId}]`),
    ]);
    if (dashed.length) {
      rules.push(`${dashed.map((l: string) => `.tree-host [data-l-id="${l}"]`).join(",")}{stroke-dasharray:10 8}`);
    }
    const ids = emphasized.value;
    if (ids) {
      rules.push(".tree-host [data-n-id]{opacity:.25!important}");
      if (ids.length) {
        rules.push(`${ids.map((id) => `.tree-host [data-n-id="${id}"]`).join(",")}{opacity:1!important;filter:drop-shadow(0 0 7px #d97706)}`);
        // Đường nối giữa hai người cùng được làm nổi
        const links = ids.flatMap((a) => ids.map((b) => `.tree-host [data-l-id="[${a}][${b}]"]`));
        if (links.length <= 2500) rules.push(`${links.join(",")}{stroke:#d97706!important;stroke-width:7px!important}`);
      }
    }
    if (panelId.value) rules.push(`.tree-host [data-n-id="${panelId.value}"]{opacity:1!important;filter:drop-shadow(0 0 9px #1d4ed8)}`);
    emphasisStyle.textContent = rules.join("\n");
  },
  { immediate: true },
);

const chips = computed(() => {
  const list: { key: string; label: string }[] = [];
  if (viewRootId.value) list.push({ key: "view", label: t('treePlus.viewingDescendants', { name: nameOf(viewRootId.value) }) });
  if (lineId.value) list.push({ key: "line", label: t('treePlus.viewingLine', { name: nameOf(lineId.value) }) });
  if (collapsed.value.size) list.push({ key: "collapsed", label: t('treePlus.collapsed', { n: collapsed.value.size }) });
  return list;
});

const clearChip = (key: string) => {
  if (key === "collapsed") collapsed.value = new Set();
  else setQuery({ [key]: null });
};

// ------------------- Mini map, reset view -------------------
const toggleMiniMap = () => {
  isMiniMap.value = !isMiniMap.value;
  if (family) {
    family.config.miniMap = isMiniMap.value;
    family.draw();
  }
};

const resetView = async () => {
  collapsed.value = new Set();
  searchQuery.value = "";
  await setQuery({ view: null, line: null, person: null, gens: null, hl: null });
  await refetchFamilyTree();
  family?.fit();
};


// ------------------- Export functions -------------------
// ─────────────────────────────────────────
//  HELPER: convert 1 URL → base64 via Canvas
// ─────────────────────────────────────────
async function urlToBase64(url: string, fallbackBase64?: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  try {
    // fetch() không bị canvas tainted, dùng FileReader để convert sang base64
    const res = await fetch(url, { mode: 'cors', cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(fallbackBase64 || url);
      reader.readAsDataURL(blob);
    });
  } catch {
    return fallbackBase64 || url;
  }
}

// ─────────────────────────────────────────
//  CORE: Clone SVG từ DOM, embed nền + avatar
// ─────────────────────────────────────────
async function buildSVG(): Promise<{ svg: string; w: number; h: number }> {
  const el = treeRef.value?.querySelector("svg") as SVGSVGElement;
  if (!el) throw new Error("SVG not found");

  // Lấy khung bao đúng phần cây (không lấy cả vùng trống của màn hình)
  const box = el.getBBox();
  const pad = 20;
  const vbX = box.x - pad;
  const vbY = box.y - pad;
  const vbW = box.width + pad * 2;
  const vbH = box.height + pad * 2;

  const cloned = el.cloneNode(true) as SVGSVGElement;


  const linkPaths = cloned.querySelectorAll('.bft-link path, .link path, g[data-link] path');
  linkPaths.forEach((path: Element) => {
    path.setAttribute('stroke-width', '3');   // độ dày mong muốn (px)
    path.setAttribute('stroke', '#7a6240');     // màu sắc (tuỳ chỉnh)
  });

  // Set width/height = vbW/vbH để canvas render đúng tỉ lệ
  cloned.setAttribute("width", String(vbW));
  cloned.setAttribute("height", String(vbH));
  // Normalize viewBox về 0,0 để background khớp
  cloned.setAttribute("viewBox", `${vbX} ${vbY} ${vbW} ${vbH}`);

  // ── Convert avatar → base64 ──
  const imgEls = Array.from(cloned.querySelectorAll("image"));
  await Promise.all(imgEls.map(async (img) => {
    const href = img.getAttribute("xlink:href") || img.getAttribute("href") || "";
    if (href && !href.startsWith("data:")) {
      const b64 = await urlToBase64(href);
      img.setAttribute("xlink:href", b64);
      img.setAttribute("href", b64);
    }
  }));

  // Bản in không cần nút bánh răng
  cloned.querySelectorAll('[data-ctrl-n-menu-id]').forEach((node) => node.remove());

  let svg = new XMLSerializer().serializeToString(cloned);
  if (!svg.includes('xmlns="http://www.w3.org/2000/svg"'))
    svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  if (!svg.includes("xmlns:xlink"))
    svg = svg.replace("<svg", '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');

  return { svg, w: vbW, h: vbH };
}

// ─────────────────────────────────────────
//  IN GIA PHẢ
// ─────────────────────────────────────────
const isPrintOpen = ref(false);
const { data: categoryData } = useFamilyCategoryQuery(categoryId);

const printName = computed(() => {
  const name = categoryData.value?.data?.familyName;
  return viewRootId.value ? [name, t('treePlus.viewingDescendants', { name: nameOf(viewRootId.value) })].filter(Boolean).join(" · ") : name;
});

function openPrint() {
  if (family) isPrintOpen.value = true;
}

/** Hiện toàn bộ cây rồi chụp lại cho bản in. */
async function captureTree() {
  const box = family.getViewBox();
  family.fit();
  await new Promise(r => setTimeout(r, 600));
  const { svg, w, h } = await buildSVG();
  family.setViewBox(box);
  return { svg, width: w, height: h };
}

// ─────────────────────────────────────────
//  EXPORT SVG
// ─────────────────────────────────────────
async function exportSVG() {
  if (!family) return;
  notify.info(t('notify.info'), t('familyChartViewer.exportingSvgPleaseWait'));
  family.fit();
  await new Promise(r => setTimeout(r, 600));
  try {
    const { svg, w, h } = await buildSVG();

    const bgRect = `<rect x="0" y="0" width="${w}" height="${h}" fill="#f3e5ab"/>`;
    const finalSvg = svg.replace(
      /(<svg[^>]*>)/,
      (match) => match + bgRect
    );

    const blob = new Blob([finalSvg], { type: "image/svg+xml;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Gia-pha.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);

  } catch (err) {
    console.error("Export SVG lỗi:", err);
    notify.error(t('notify.info'), t('familyChartViewer.failedToExportSvg'));
  }
}
</script>

<template>
  <div class="flex h-screen flex-col bg-slate-50 ">
    <HeaderFamilyTree v-model="searchQuery" :isMiniMap="isMiniMap" :searchSuggestions="searchSuggestions"
      @toggleMiniMap="toggleMiniMap" @resetView="resetView" @goToRoot="handleRootFocus" @search="handleSearch"
      @clearSearch="clearSearch" @selectSuggestion="selectSuggestion" @print="openPrint"
      :horizontal="isHorizontal" :has-me="!!meId && nodeById.has(meId)" @fullscreen="toggleFullscreen" @rotate="toggleOrientation"
      @insights="isInsightsOpen = true" @find-me="selectPerson(meId!)" @tools="isToolsOpen = true">
      <template #filters>
        <TreeToolbar :generations="maxGenerations" :max-generations="generationCount" :highlight="highlight"
          :matched="highlight ? emphasized?.length ?? 0 : 0" :chips="chips"
          @generations="(n) => setQuery({ gens: n })" @highlight="(v) => setQuery({ hl: v, line: null })"
          @clear="clearChip" @kinship="openKinship()" />
      </template>
    </HeaderFamilyTree>


    <div class="flex-1 overflow-hidden border-2 border-slate-200 shadow-inner parchment-bg relative">

      <!-- tree render -->
      <div v-if="drawing || drawFailed || isLoadingFamilyTree"
        class="pointer-events-none absolute inset-x-0 top-1/2 z-30 flex justify-center px-4" role="status">
        <div class="pointer-events-auto rounded-2xl border border-line bg-white px-6 py-4 text-center shadow-lg">
          <template v-if="drawFailed">
            <p class="text-sm font-semibold text-ink">{{ t('familyChart.drawFailed') }}</p>
            <AppButton :icon="RefreshCw" size="sm" class="mt-3" @click="retryDraw">{{ t('familyChart.retry') }}</AppButton>
          </template>
          <p v-else class="text-sm font-semibold text-ink animate-pulse">{{ t('familyChart.drawing') }}</p>
        </div>
      </div>
      <div ref="treeRef" class="tree-host h-full w-full parchment-bg"></div>

      <PersonPanel v-if="panelPerson" :key="panelPerson.id" :person="panelPerson" :nodes="processedFamilyData"
        :can-write="canWriteNode" :can-relate="canManageRelationship" :collapsed="collapsed.has(panelPerson.id)"
        @close="setQuery({ person: null })" @select="selectPerson" @center="focusNode(panelPerson.id)"
        @descendants="handleViewChildren(panelPerson.id)" @line="showLine(panelPerson.id)"
        @toggle-branch="toggleBranch(panelPerson.id)" @print="printBranch(panelPerson.id)" @kinship="openKinship(panelPerson.id)"
        @edit="handleEditNode(panelPerson.id)" @add-child="handleClickAddChildren(panelPerson.id)"
        @add-children="openBulk(panelPerson.id)" @add-partner="handleAddPartner(panelPerson.id)"
        @relation="changeRelation" :me-id="meId" @toggle-me="toggleMe(panelPerson.id)"
        @call-me="openKinship(meId, panelPerson.id)">
        <PersonExtras :person="panelPerson" :nodes="processedFamilyData" :can-write="canWriteNode" @changed="refetchFamilyTree()" />
      </PersonPanel>
      <TreeKinshipModal :pick="kinshipPick" :family-id="familyId" :nodes="processedFamilyData" @close="kinshipPick = null" />
      <TreeToolsModal :open="isToolsOpen" :category-id="categoryId" :can-write="canWriteNode" :can-delete="canDeleteNode"
        :can-share="canWriteFamily" @close="isToolsOpen = false" @changed="refetchFamilyTree()" />
      <TreeInsightsModal :open="isInsightsOpen" :nodes="processedFamilyData" @close="isInsightsOpen = false"
        @select="openFromInsights" />

      <!-- Loading overlay khi đang tải dữ liệu -->
      <div v-if="isLoadingFamilyTree"
        class="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-30">
        <div class="bg-white/90 rounded-2xl shadow-xl p-6 flex flex-col items-center">
          <div class="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p class="text-stone-700 font-medium">{{ t('familyChartViewer.loadingFamilyTree') }}</p>
          <p class="text-stone-500 text-sm mt-1">{{ t('familyChartViewer.pleaseWaitAMoment') }}</p>
        </div>
      </div>

      <!-- Empty state overlay -->
      <div v-if="isEmpty" class="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-sm z-20">
        <div class="text-center p-8 bg-white/90 rounded-2xl shadow-xl max-w-md mx-4">
          <svg class="w-20 h-20 mx-auto text-amber-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <h3 class="text-2xl text-stone-800 mb-2">{{ t('familyChartViewer.noMembersYet') }}</h3>
          <p class="text-stone-500 mb-6">{{ t('familyChartViewer.addTheFirstMemberTo') }}</p>
          <AppButton :icon="UserPlus" @click="handleAddFirstNodeOpen">
              {{ t('familyChartViewer.addTheFirstMember') }}
          </AppButton>
        </div>
      </div>
    </div>


    <!--  modal -->
    <BulkChildrenModal :open="!!bulkParent" :parent="bulkParent" :partners="bulkPartners"
      :saving="addChildrenMutation.isPending.value" @close="bulkParentId = null" @save="saveBulk" />

    <AddFistPersonModal :is-open="isModalAddFirstNodeOpen" @close="isModalAddFirstNodeOpen = false"
      @save="onCreateRootPerson" />

    <AddPartnerModel :isOpen="isModelAddPartnerOpen" :member="selectedMember" @close="isModelAddPartnerOpen = false"
      @save="onAddPartnerPerson" />

    <AddChildrenModal :isOpen="isModalAddChildrenOpen" :member="selectedMember" @close="isModalAddChildrenOpen = false"
      @save="onAddChildPerson" />

    <AddSiblingsModal :isOpen="isModalAddSiblingOpen" :member="selectedMember" @close="isModalAddSiblingOpen = false"
      @save="onAddSiblingPerson" />

    <EditPersonModal :isOpen="isModalUpdateChildrenOpen" :member="selectedMember"
      @close="isModalUpdateChildrenOpen = false" @save="onEditNode" />

    <PrintTreeModal :open="isPrintOpen" :family-name="printName" :capture="captureTree"
      @close="isPrintOpen = false" @export-svg="exportSVG" />

    <ConfirmForm
      :show="showConfirm"
      :is-loading="isConfirmLoading"
      :title="confirmTitle"
      :description="confirmDescription"
      :confirm-text="confirmText"
      :cancel-text="cancelText"
      :variant="confirmVariant"
      @close="onCloseConfirm"
      @confirm="onConfirmDialog"
    />
  </div>
</template>

<style scoped>
/* ====================  TEMPLATE ================ */

:deep(.bft-minimap) {
  background-color: rgba(243, 229, 171, 0.8) !important;
  /* Màu giấy có độ trong suốt */
  opacity: 0.9;
}

/* Ẩn bớt các nút điều hướng bên trong minimap nếu thấy rối */
:deep(.bft-minimap .bft-button) {
  display: none;
}

/* Ẩn thanh công cụ mặc định (Search.) */
:deep([data-ctrl-menu]),
:deep(.bft-control-container),
:deep(.bft-search) {
  display: none !important;
}

:deep(.bft-search-results) {
  display: block !important;
  position: fixed !important;
  top: 80px !important;
  right: 24px !important;
  z-index: 999;
}

/* 1. Tô màu đỏ và làm to tất cả các đường vẽ */
:deep(.bft-link path),
:deep(.link path),
:deep(g[data-link] path) {
  stroke: #7a6240 !important;
  stroke-width: 3px !important;
}

/* 2. Ngay lập tức TRẢ LẠI trạng thái cũ cho icon trong node và menu để không bị đỏ/to */
:deep(.menu-button path) {
  stroke: initial !important;
  stroke-width: initial !important;
}

/* Nền familytree phong cách giấy cũ đậm nét */
.parchment-bg {
  background-color: #e6dbc1 !important;
  background-position: center bottom;
  background-image: v-bind(bgImageStyle) !important;
  background-blend-mode: multiply;
  box-shadow: inset 0 0 60px rgba(60, 40, 20, 0.12) !important;
  background-size: cover;
}

/* Đè (override) để hiện nền giấy, nhưng không làm trong suốt các menu */
.parchment-bg svg:first-child {
  background: transparent !important;
}

/* Đảm bảo menu và các form chỉnh sửa */
[data-ctrl-n-menu],
[data-ctrl-ec-f],
.bft-menu,
.bft-edit-form {
  background-color: white !important;
  background-image: none !important;
  opacity: 1 !important;
}

/* Định vị lại danh sách kết quả để nó nhảy đúng vào dưới ô tìm kiếm của bạn */
.bft-search-results {
  display: block !important;
  position: fixed !important;
  top: 80px !important;
  right: 24px !important;
  z-index: 999;
}


/* 1. Khi đang tìm kiếm, làm mờ các node không liên quan */
:deep(.is-searching) :deep([data-n-id]) {
  opacity: 0.35;
  transition: opacity 0.6s ease;
}

/* 2. Node được tìm thấy giữ độ rõ nét 100% */
:deep(.is-searching) :deep(.found-node-highlight) {
  opacity: 1;
}

/* 3. Chỉ hiệu ứng viền cho khung hình chữ nhật chính (khung ngoài cùng) */
:deep(.found-node-highlight)> :deep(rect:first-child) {
  stroke: #007bff !important;
  stroke-width: 8px !important;
  stroke-dasharray: 8;
  animation: dash-draw 5s linear infinite;
  fill: #fffbeb !important;
}

@keyframes dash-draw {
  from {
    stroke-dashoffset: 100;
  }

  to {
    stroke-dashoffset: 0;
  }
}
</style>