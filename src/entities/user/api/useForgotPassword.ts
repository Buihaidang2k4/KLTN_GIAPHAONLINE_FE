import { authService } from "@/shared/api/auth.service";
import { notify } from "@/shared/utils/notify";
import { useMutation } from "@tanstack/vue-query";
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message";
import type { ApiResponse } from "@/shared/types/api-response.types";
import type { ResetPasswordReq } from "@/shared/types/auth/auth.types";
import { t } from '@/shared/i18n'


export function useResetPassword() {

    return useMutation<ApiResponse<void>, Error, ResetPasswordReq>({
        mutationFn: (data: ResetPasswordReq) => authService.resetPassword(data),

        onSuccess: async () => {
            notify.success(t('notify.info'), t('forgotPassword.passwordChanged'));

        },

        onError: (err: any) => {
            const mess = getApiErrorMessage(err);
            notify.error(t('notify.info'), mess);
        },
        retry: false
    });

}


