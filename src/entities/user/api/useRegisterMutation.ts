import { authService } from "@/shared/api/auth.service";
import type { RegisterReq } from "@/shared/types/auth/auth.types";
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message";
import { notify } from "@/shared/utils/notify";
import { useMutation } from "@tanstack/vue-query";
import { t } from '@/shared/i18n'

export function useRegisterMutation() {
    const mutation = useMutation({
        mutationFn: (data: RegisterReq) => authService.register(data),

        onSuccess: () => {
            notify.success(t('registerMutation.registrationSuccessful'), t('registerMutation.youCanSignInNow'));
        },

        onError: (error: any) => {
            const mess = getApiErrorMessage(error);
            notify.error(t('registerMutation.somethingWentWrongWhileRegistering'), mess);
        },
    });

    return {
        register: mutation.mutate,
        registerAsync: mutation.mutateAsync,
        isRegistering: mutation.isPending,
    };
}