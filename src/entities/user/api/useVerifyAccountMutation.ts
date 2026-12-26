import { useRouter } from "vue-router";
import { authService } from "@/shared/api/auth.service";
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message";
import { notify } from "@/shared/utils/notify";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys";
import { t } from '@/shared/i18n'

export function useVerifyAccountMutation() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (token: string) => authService.verifyAccount(token),

        onSuccess: async () => {
            notify.success(t('verifyAccountMutation.accountActivatedSuccessfully'));
            await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AUTH.profile() });
            router.push("/family/dashboard");
        },

        onError: (error: any) => {
            const msg = getApiErrorMessage(error);
            notify.error(t('verifyAccountMutation.accountVerificationFailed'), msg);
        },
    });

    return {
        verifyAccount: mutation.mutate,
        verifyAccountAsync: mutation.mutateAsync,
        isVerifyingAccount: mutation.isPending,
    };
}