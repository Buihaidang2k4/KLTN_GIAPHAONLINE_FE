import { authService } from "@/shared/api/auth.service";
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys";
import type { LoginReq } from "@/shared/types/auth/auth.types";
import { notify } from "@/shared/utils/notify";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message";
import { t } from '@/shared/i18n'

export function useLoginMutation() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data: LoginReq) => authService.login(data),

        onSuccess: async () => {
            notify.success(t('notify.info'), t('loginMutation.signedInSuccessfully'));

            await queryClient.refetchQueries({
                queryKey: QUERY_KEYS.AUTH.profile(),
            });
        },

        onError: (err: any) => {
            const mess = getApiErrorMessage(err);
            notify.error(t('loginMutation.incorrectAccountOrPassword'), mess);
        },
    });

    return {
        login: mutation.mutate,
        loginAsync: mutation.mutateAsync,
        isLoggingIn: mutation.isPending,
    };
}