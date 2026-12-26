import { useRegisterMutation } from "@/entities/user/api/useRegisterMutation";
import { onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import type { RegisterReq } from "@/shared/types/auth/auth.types";
import { t } from '@/shared/i18n'

const REGISTER_FORM_STORAGE_KEY = "register_form_draft";

/** Toàn bộ trạng thái của form đăng ký: kiểm tra dữ liệu, lưu nháp và gửi yêu cầu. */
export function useRegisterForm() {
    const router = useRouter();
    const { registerAsync, isRegistering } = useRegisterMutation();

    const registerForm = ref<RegisterReq>({
        fullName: "",
        email: "",
        phoneNumber: "",
        familyName: "",
        password: "",
        confirmPassword: "",
    });

    const errors = ref({
        fullName: "",
        email: "",
        phoneNumber: "",
        familyName: "",
        password: "",
        confirmPassword: "",
    });

    const clearErrors = () => {
        errors.value = {
            fullName: "",
            email: "",
            phoneNumber: "",
            familyName: "",
            password: "",
            confirmPassword: "",
        };
    };

    onMounted(() => {
        const savedData = localStorage.getItem(REGISTER_FORM_STORAGE_KEY);

        if (savedData) {
            const parsed = JSON.parse(savedData);

            registerForm.value.fullName = parsed.fullName || "";
            registerForm.value.email = parsed.email || "";
            registerForm.value.phoneNumber = parsed.phoneNumber || "";
            registerForm.value.familyName = parsed.familyName || "";
        }
    });

    watch(
        registerForm,
        (newValue) => {
            localStorage.setItem(
                REGISTER_FORM_STORAGE_KEY,
                JSON.stringify({
                    fullName: newValue.fullName,
                    email: newValue.email,
                    phoneNumber: newValue.phoneNumber,
                    familyName: newValue.familyName,
                })
            );
        },
        { deep: true }
    );

    /** Kiểm tra từng trường và điền thông báo lỗi ngay cạnh trường đó. */
    const validate = (): boolean => {
        clearErrors();
        let isValid = true;

        const fullName = registerForm.value.fullName.trim();
        const email = registerForm.value.email.trim();
        const phoneNumber = registerForm.value.phoneNumber.trim();
        const familyName = registerForm.value.familyName.trim();
        const password = registerForm.value.password;
        const confirmPassword = registerForm.value.confirmPassword;

        if (!fullName) {
            errors.value.fullName = t('register.pleaseEnterYourFullName');
            isValid = false;
        } else if (fullName.length < 5) {
            errors.value.fullName = t('register.fullNameMustBeAt');
            isValid = false;
        }

        if (!email) {
            errors.value.email = t('common.pleaseEnterYourEmail');
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.value.email = t('common.invalidEmail');
            isValid = false;
        }

        if (!phoneNumber) {
            errors.value.phoneNumber = t('register.pleaseEnterYourPhoneNumber');
            isValid = false;
        }
        if (!validatePhoneNumber(phoneNumber)) {
            isValid = false;
        }

        if (!familyName) {
            errors.value.familyName = t('register.pleaseEnterTheFamilyName');
            isValid = false;
        } else if (familyName.length < 2) {
            errors.value.familyName = t('register.familyNameMustBeAt');
            isValid = false;
        }

        if (!password) {
            errors.value.password = t('login.pleaseEnterYourPassword');
            isValid = false;
        } else if (password.length < 6) {
            errors.value.password = t('createAccount.passwordMustBeAtLeast');
            isValid = false;
        }

        if (!confirmPassword) {
            errors.value.confirmPassword = t('createAccount.pleaseReEnterThePassword');
            isValid = false;
        } else if (password !== confirmPassword) {
            errors.value.confirmPassword = t('common.passwordsDoNotMatch');
            isValid = false;
        }

        return isValid;
    };

    const normalizePhoneNumber = (phone: string): string => {
        return phone.replace(/[\s.-]/g, "");
    };

    const validatePhoneNumber = (phone: string): boolean => {
        const normalizedPhone = normalizePhoneNumber(phone);

        const phoneRegex = /^(0|\+84|84)(3|5|7|8|9)\d{8}$/;

        if (!normalizedPhone) {
            errors.value.phoneNumber = t('register.pleaseEnterYourPhoneNumber');
            return false;
        }

        if (!phoneRegex.test(normalizedPhone)) {
            errors.value.phoneNumber =
                t('register.invalidPhoneNumberExample0912345678');
            return false;
        }

        return true;
    };

    const registerHandler = async (opts?: { agreeTerms?: boolean }) => {
        if (opts?.agreeTerms === false) return;
        if (!validate()) return;
        if (isRegistering.value) return;

        const normalizedPhoneNumber = normalizePhoneNumber(registerForm.value.phoneNumber.trim());

        try {
            await registerAsync({
                ...registerForm.value,
                fullName: registerForm.value.fullName.trim(),
                email: registerForm.value.email.trim(),
                phoneNumber: normalizedPhoneNumber,
                familyName: registerForm.value.familyName.trim(),
            });

            localStorage.removeItem(REGISTER_FORM_STORAGE_KEY);

            router.push('/login');

        } catch (error) {
            console.error("Register failed:", error);
        }
    };

    return {
        registerForm,
        errors,
        validate,
        registerHandler,
        isRegistering,
    };
}