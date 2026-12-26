import { authService } from "@/shared/api/auth.service";
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message";
import { notify } from "@/shared/utils/notify";
import { useMutation } from "@tanstack/vue-query";
import { t } from '@/shared/i18n'

export function useReSendTokenVerifyAccountMutation() {
    const mutation = useMutation({
        mutationFn: (accountId: string) => authService.reSendTokenVerify(accountId),

        onSuccess: () => {
            notify.success("RE_SEND_TOKEN_VERIFY_SUCCESS");
        },

        onError: (error: any) => {
            const mess = getApiErrorMessage(error);
            notify.error(t('reSendTokenVerifyAccountMutation.incorrectVerificationCode'), mess);
        },
    });

    return {
        reSendTokenVerify: mutation.mutate,
        reSendTokenVerifyAsync: mutation.mutateAsync,
        isVerifyingAccount: mutation.isPending,
    };
}