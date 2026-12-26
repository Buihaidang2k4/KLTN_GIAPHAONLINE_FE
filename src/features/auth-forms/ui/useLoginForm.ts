import { useLoginMutation } from "@/entities/user/api/useLoginMutation";
import { roleService } from "@/shared/api/role.service";
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { t } from '@/shared/i18n'

const REMEMBER_EMAIL_KEY = "remember_login_email";

/** Form đăng nhập: kiểm tra dữ liệu, nhớ email và điều hướng theo loại tài khoản sau khi đăng nhập. */
export function useLoginForm() {
    const router = useRouter();
    const route = useRoute();
    const { login, isLoggingIn } = useLoginMutation();

    const email = ref("");
    const password = ref("");
    const showPassword = ref(false);
    const remember = ref(false);

    const errors = ref({
        email: "",
        password: "",
    });

    onMounted(() => {
        const saved = localStorage.getItem(REMEMBER_EMAIL_KEY);
        if (saved) {
            email.value = saved;
            remember.value = true;
        }
    });

    const clearErrors = () => {
        errors.value.email = "";
        errors.value.password = "";
    }

    const validate = () => {
        clearErrors();

        let isValid = true;

        if (!email.value.trim()) {
            errors.value.email = t('common.pleaseEnterYourEmail');
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
            errors.value.email = t('common.invalidEmail');
            isValid = false;
        }

        if (!password.value.trim()) {
            errors.value.password = t('login.pleaseEnterYourPassword');
            isValid = false;
        }

        return isValid;
    }

    const resolvePostLoginPath = async (): Promise<string> => {
        const redirect = route.query.redirect;
        if (typeof redirect === "string" && redirect.startsWith("/") && !redirect.startsWith("//")) {
            return redirect;
        }
        try {
            const res = await roleService.isSystemAccount();
            if (res.data === true) return "/system";
        } catch {
            // fall through to family
        }
        return "/family";
    };

    // Lỗi đăng nhập đã được mutation hiển thị, dùng `login` để không phát sinh promise bị từ chối
    const submit = () => {
        if (!validate()) return;

        login(
            { email: email.value.trim(), password: password.value },
            {
                onSuccess: async () => {
                    if (remember.value) {
                        localStorage.setItem(REMEMBER_EMAIL_KEY, email.value.trim());
                    } else {
                        localStorage.removeItem(REMEMBER_EMAIL_KEY);
                    }
                    const path = await resolvePostLoginPath();
                    router.push(path);
                }
            }
        );
    }

    const isSubmitDisabled = computed(() => isLoggingIn.value);

    return {
        email,
        password,
        showPassword,
        remember,
        errors,
        submit,
        isLoggingIn,
        isSubmitDisabled,
    };

}