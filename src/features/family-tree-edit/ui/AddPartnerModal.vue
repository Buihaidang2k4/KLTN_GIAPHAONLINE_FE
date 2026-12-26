<script setup lang="ts">
import { RELATION_TYPE } from '@/shared/constants/type.constants'
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, watch } from "vue";
import { X, Camera, Trash2, User, Phone, MapPin, BookOpen, Calendar, ChevronDown, AlertCircle, Heart } from 'lucide-vue-next'
import type { PersonReq } from "@/shared/types/family/family-tree.types";
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as zod from "zod";
import { t } from '@/shared/i18n'
import { GENDER, LIFE_STATUS } from '@/shared/constants/type.constants'

const props = defineProps<{
    isOpen: boolean;
    member: any;
}>();

const emit = defineEmits<{ close: []; save: [data: PersonReq] }>();

// Validation Schema
const schema = toTypedSchema(
    zod.object({
        fullName: zod
            .string()
            .trim()
            .min(1, t('common.fullNameIsRequired'))
            .max(100, t('common.fullNameMustNotExceed')),

        gender: zod.nativeEnum(GENDER),

        lifeStatus: zod.nativeEnum(LIFE_STATUS),

        birthDate: zod
            .string()
            .optional()
            .refine(
                (date) => {
                    if (!date) return true;
                    return new Date(date) <= new Date();
                },
                {
                    message: t('addPartner.invalidDateOfBirth'),
                }
            ),

        deathDate: zod.string().optional(),

        phoneNumber: zod
            .string()
            .regex(
                /^(0|\+84)[0-9]{9}$/,
                t('family.account.invalidPhone')
            )
            .optional()
            .or(zod.literal("")),

        originPlace: zod
            .string()
            .trim()
            .max(255, t('common.hometownMustNotExceed255'))
            .optional(),

        placeOfResidence: zod
            .string()
            .trim()
            .max(255, t('common.currentResidenceMustNotExceed'))
            .optional(),

        biography: zod
            .string()
            .trim()
            .max(1000, t('common.biographyMustNotExceed1000'))
            .optional(),

        graveLocation: zod
            .string()
            .trim()
            .max(255, t('common.burialPlaceMustNotExceed'))
            .optional(),

        relationType: zod.number(),
        birthOrder: zod.coerce
            .number()
            .int(t('addPartner.birthOrderMustBeA'))
            .min(1, t('common.birthOrderMustBeAt')),
    })
        .refine(
            (data) => {
                if (!data.birthDate || !data.deathDate) return true;

                return (
                    new Date(data.birthDate).getTime() <
                    new Date(data.deathDate).getTime()
                );
            },
            {
                message: t('common.dateOfBirthMustBe'),
                path: ["deathDate"],
            }
        )
);

const { values, errors, defineField, handleSubmit, resetForm, setValues } = useForm({
    validationSchema: schema,
    initialValues: {
        fullName: "",
        gender: props.member?.gender?.toLowerCase() === 'male' ? GENDER.FEMALE : GENDER.MALE,
        lifeStatus: LIFE_STATUS.ALIVE,
        birthOrder: 1,
        relationType: RELATION_TYPE.SPOUSE,
        biography: "",
        birthDate: "",
        deathDate: "",
        phoneNumber: "",
        originPlace: "",
        graveLocation: "",
        placeOfResidence: "",
    }
});

const [fullName] = defineField("fullName");
const [gender] = defineField("gender");
const [lifeStatus] = defineField("lifeStatus");
const [birthDate] = defineField("birthDate");
const [deathDate] = defineField("deathDate");
const [phoneNumber] = defineField("phoneNumber");
const [originPlace] = defineField("originPlace");
const [placeOfResidence] = defineField("placeOfResidence");
const [biography] = defineField("biography");
const [graveLocation] = defineField("graveLocation");
const [birthOrder] = defineField("birthOrder");
const [relationType] = defineField("relationType");

const avatarFile = ref<File | undefined>();
const avatarPreview = ref<string | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);

const handleFileChange = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (avatarPreview.value) {
        URL.revokeObjectURL(avatarPreview.value);
    }

    avatarFile.value = file;
    avatarPreview.value = URL.createObjectURL(file);
};

const removeAvatar = () => {
    if (avatarPreview.value) {
        URL.revokeObjectURL(avatarPreview.value);
    }

    avatarFile.value = undefined;
    avatarPreview.value = null;

    if (fileInputRef.value) {
        fileInputRef.value.value = "";
    }
};

const triggerFileInput = () => {
    fileInputRef.value?.click();
};

const onSave = handleSubmit((values) => {
    const payload: PersonReq = {
        ...values,
        birthDate: values.birthDate || undefined,
        deathDate: values.lifeStatus === LIFE_STATUS.DECEASED ? (values.deathDate || undefined) : undefined,
        graveLocation: values.lifeStatus === LIFE_STATUS.DECEASED ? (values.graveLocation || undefined) : undefined,
        avatar: avatarFile.value,
        generation: props.member?.generation || 1,
    };
    emit("save", payload);
    handleClose();
});

const handleClose = () => {
    if (avatarPreview.value) {
        URL.revokeObjectURL(avatarPreview.value);
    }

    resetForm();

    avatarFile.value = undefined;
    avatarPreview.value = null;

    emit("close");
};;

// Auto set opposite gender when member changes
watch(
    () => props.member,
    (newMember) => {
        if (!newMember) return;

        const oppositeGender =
            newMember.gender === GENDER.MALE
                ? GENDER.FEMALE
                : GENDER.MALE;

        setValues({
            gender: oppositeGender,
        });
    },
    { immediate: true }
);

watch(
    () => props.isOpen,
    (open) => {
        if (!open) {
            if (avatarPreview.value) {
                URL.revokeObjectURL(avatarPreview.value);
            }

            resetForm();

            avatarFile.value = undefined;
            avatarPreview.value = null;
        }
    }
);
</script>

<template>
    <AppModal
        :open="isOpen"
        :title="t('addPartner.addASpouse')"
        :subtitle="t('addChildren.childOfValue', { value: member?.personName || member?.name || t('common.member') })"
        :icon="Heart"
        size="xl"
        @close="handleClose"
    >
        <!-- Tiêu đề -->

        <div class="flex flex-col lg:flex-row gap-12">
            <!-- Cột trái: Ảnh đại diện -->
            <div class="flex flex-col items-center flex-shrink-0 lg:w-48 pt-2">
                <div class="relative group">
                    <div
                        class="absolute inset-0 bg-rose-500 rounded-full blur-2xl opacity-10 group-hover:opacity-20 transition-opacity">
                    </div>
                    <div @click="triggerFileInput"
                        class="relative h-40 w-40 rounded-full border-4 border-white shadow-2xl overflow-hidden ring-1 ring-stone-100 bg-stone-50 flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.02]">
                        <img v-if="avatarPreview" :src="avatarPreview"
                            class="h-full w-full object-cover" />
                        <div v-else class="flex flex-col items-center text-stone-300">
                            <User :size="48" stroke-width="1.5" />
                            <span class="text-[10px] font-bold mt-2 uppercase tracking-tighter">{{ t('common.addPhoto') }}</span>
                        </div>

                        <div
                            class="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-[2px]">
                            <Camera :size="24" />
                            <span class="text-[10px] font-bold mt-1 uppercase">{{ t('common.change') }}</span>
                        </div>
                    </div>

                    <AppIconButton
                        :icon="Trash2"
                        :label="t('common.removeAvatar')"
                        variant="danger"
                        size="sm"
                        class="absolute top-0 right-0"
                        v-if="avatarPreview"
                        @click.stop="removeAvatar" />
                </div>
                <input ref="fileInputRef" type="file" accept="image/*" class="hidden"
                    @change="handleFileChange" />
                <p
                    class="text-[10px] text-stone-400 mt-4 uppercase tracking-widest font-bold text-center">
                    {{ t('common.portrait') }}</p>
            </div>

            <!-- Cột phải: Form nhập liệu -->
            <div class="flex-1 space-y-5">
                <div class="space-y-4">
                    <!-- Họ và Tên -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-start">
                        <label
                            class="app-label flex items-center gap-2">
                            {{ t('common.fullName2') }} <span class="text-red-500">*</span>
                        </label>
                        <div class="space-y-1">
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300">
                                    <User :size="16" />
                                </span>
                                <input v-model="fullName" type="text" :placeholder="t('addPartner.enterName')"
                                    class="app-control pl-11" :class="{ 'app-control--error': errors.fullName }" />
                            </div>
                            <div v-if="errors.fullName"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                <AlertCircle :size="12" />
                                {{ errors.fullName }}
                            </div>
                        </div>
                    </div>

                    <!-- Giới tính & Thứ tự -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-center">
                        <label
                            class="app-label block">{{ t('common.gender') }}</label>
                        <div class="relative">
                            <select v-model="gender"
                                class="app-control w-full">
                                <option :value="GENDER.MALE">{{ t('addPartner.male') }}</option>
                                <option :value="GENDER.FEMALE">{{ t('addPartner.female') }}</option>
                            </select>
                            <ChevronDown
                                class="absolute right-4 top-1/2 -translate-y-1/2 text-stone-300 pointer-events-none"
                                :size="16" />
                        </div>
                    </div>

                    <!-- Thứ tự sinh -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-center">
                        <label class="app-label block">
                            {{ t('common.birthOrder') }}
                        </label>

                        <div class="space-y-1">
                            <input v-model="birthOrder" type="number" min="1"
                                class="app-control" :class="{ 'app-control--error': errors.birthOrder }" />

                            <div v-if="errors.birthOrder"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold">
                                <AlertCircle :size="12" />
                                {{ errors.birthOrder }}
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-center">
                        <label class="app-label block">{{ t('treePlus.relationType') }}</label>
                        <select v-model="relationType" class="app-control">
                            <option :value="RELATION_TYPE.SPOUSE">{{ t('treePlus.spouse') }}</option>
                            <option :value="RELATION_TYPE.CONCUBINE">{{ t('treePlus.concubine') }}</option>
                        </select>
                    </div>

                    <!-- Ngày sinh & SĐT -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-start">
                        <label
                            class="app-label block">{{ t('common.dateOfBirth') }}</label>
                        <div class="space-y-1">
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300">
                                    <Calendar :size="16" />
                                </span>
                                <input v-model="birthDate" type="date"
                                    class="app-control pl-11" :class="{ 'app-control--error': errors.birthDate }" />
                            </div>
                            <div v-if="errors.birthDate"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                <AlertCircle :size="12" />
                                {{ errors.birthDate }}
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-center">
                        <label
                            class="app-label block">{{ t('common.status') }}</label>
                        <div class="relative">
                            <select v-model="lifeStatus"
                                class="app-control w-full">
                                <option :value="LIFE_STATUS.ALIVE">{{ t('common.living') }}</option>
                                <option :value="LIFE_STATUS.DECEASED">{{ t('common.deceased') }}</option>
                            </select>
                            <ChevronDown
                                class="absolute right-4 top-1/2 -translate-y-1/2 text-stone-300 pointer-events-none"
                                :size="16" />
                        </div>
                    </div>

                    <!-- Thông tin khi Đã mất -->
                    <Transition name="expand">
                        <div v-if="values.lifeStatus === LIFE_STATUS.DECEASED"
                            class="space-y-4 pt-4 border-t border-rose-50 bg-rose-50/10 p-5 rounded-2xl">
                            <div class="grid grid-cols-1 gap-2 sm:grid-cols-[130px_1fr] sm:gap-6 items-start">
                                <label
                                    class="app-label block">{{ t('common.dateOfDeath') }}</label>
                                <div class="space-y-1">
                                    <div class="relative">
                                        <span
                                            class="absolute left-4 top-1/2 -translate-y-1/2 text-rose-200">
                                            <Calendar :size="16" />
                                        </span>
                                        <input v-model="deathDate" type="date"
                                            class="app-control pl-11" :class="{ 'app-control--error': errors.deathDate }" />
                                    </div>
                                    <div v-if="errors.deathDate"
                                        class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                        <AlertCircle :size="12" />
                                        {{ errors.deathDate }}
                                    </div>
                                </div>
                            </div>
                            <div class="grid grid-cols-1 gap-2 sm:grid-cols-[130px_1fr] sm:gap-6 items-start">
                                <label
                                    class="app-label block">{{ t('common.burialPlace') }}</label>
                                <div class="space-y-1">
                                    <div class="relative">
                                        <span
                                            class="absolute left-4 top-1/2 -translate-y-1/2 text-rose-200">
                                            <MapPin :size="16" />
                                        </span>
                                        <input v-model="graveLocation" type="text"
                                            :placeholder="t('common.enterBurialAddress')"
                                            class="app-control pl-11" :class="{ 'app-control--error': errors.graveLocation }" />
                                    </div>
                                    <div v-if="errors.graveLocation"
                                        class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                        <AlertCircle :size="12" />
                                        {{ errors.graveLocation }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Transition>

                    <!-- Địa chỉ & Liên hệ -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-start pt-2">
                        <label
                            class="app-label block">{{ t('common.phoneNumber') }}</label>
                        <div class="space-y-1">
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300">
                                    <Phone :size="16" />
                                </span>
                                <input v-model="phoneNumber" type="tel" placeholder="0xxx..."
                                    class="app-control pl-11" :class="{ 'app-control--error': errors.phoneNumber }" />
                            </div>
                            <div v-if="errors.phoneNumber"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                <AlertCircle :size="12" />
                                {{ errors.phoneNumber }}
                            </div>
                        </div>
                    </div>

                    <!-- Quê quán -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-start">
                        <label
                            class="app-label block">
                            {{ t('common.hometown') }}
                        </label>
                        <div class="space-y-1">
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300">
                                    <MapPin :size="16" />
                                </span>

                                <input v-model="originPlace" type="text" :placeholder="t('addPartner.ancestralHome')"
                                    class="app-control pl-11" :class="{ 'app-control--error': errors.originPlace }" />
                            </div>

                            <div v-if="errors.originPlace"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                <AlertCircle :size="12" />
                                {{ errors.originPlace }}
                            </div>
                        </div>

                    </div>

                    <!-- Nơi ở hiện tại -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-start">
                        <label
                            class="app-label block">
                            {{ t('common.currentResidence') }}
                        </label>
                        <div class="space-y-1">
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300">
                                    <MapPin :size="16" />
                                </span>

                                <input v-model="placeOfResidence" type="text"
                                    :placeholder="t('common.currentAddress')" class="app-control pl-11" :class="{ 'app-control--error': errors.placeOfResidence }" />
                            </div>

                            <div v-if="errors.placeOfResidence"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                <AlertCircle :size="12" />
                                {{ errors.placeOfResidence }}
                            </div>
                        </div>
                    </div>

                    <!-- Tiểu sử -->
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-[150px_1fr] sm:gap-6 items-start pt-4">
                        <label
                            class="app-label block">
                            {{ t('common.biography') }}
                        </label>
                        <div class="space-y-1">
                            <div class="relative">
                                <span class="absolute left-4 top-4 text-stone-300">
                                    <BookOpen :size="16" />
                                </span>

                                <textarea v-model="biography" rows="3"
                                    :placeholder="t('addPartner.additionalPersonalNotes')" class="app-control pl-11" :class="{ 'app-control--error': errors.biography }"></textarea>
                            </div>

                            <div v-if="errors.biography"
                                class="flex items-center gap-1 text-[10px] text-red-500 font-bold ml-1">
                                <AlertCircle :size="12" />
                                {{ errors.biography }}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>

        <!-- Footer -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" @click="handleClose">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Heart" @click="onSave">
                    {{ t('addPartner.addMarriage') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

<style scoped>

@keyframes pop-in {
    from {
        opacity: 0;
        transform: scale(0.96) translateY(20px);
    }

    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

.animate-pop-in {
    animation: pop-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.expand-enter-active,
.expand-leave-active {
    transition: all 0.3s ease;
    max-height: 400px;
    opacity: 1;
    overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
    max-height: 0;
    opacity: 0;
    transform: translateY(-10px);
}

.custom-scrollbar::-webkit-scrollbar {
    width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #f1f1f1;
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #e5e5e5;
}


</style>
