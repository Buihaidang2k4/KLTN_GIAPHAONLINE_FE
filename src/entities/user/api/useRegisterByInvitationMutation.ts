import { authService } from "@/shared/api/auth.service";
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message";
import type { RegisterByInvitationReq } from "@/shared/types/auth/auth.types";
import { notify } from "@/shared/utils/notify";
import { useMutation } from "@tanstack/vue-query";
import { t } from '@/shared/i18n'

export function useRegisterByInvitationMutation() {
    const mutation = useMutation({
        mutationFn: ({ token, data }: { token: string; data: RegisterByInvitationReq }) =>
            authService.registerByInvitation(token, data),

        onSuccess: () => {
            notify.success(t('registerByInvitationMutation.accountRegisteredSuccessfully'));

            window.location.href = "/login";
        },

        onError: (error: any) => {
            notify.error(getApiErrorMessage(error));
        },
    });

    return {
        registerByInvitation: mutation.mutate,
        isRegisteringByInvitation: mutation.isPending,
    };
}