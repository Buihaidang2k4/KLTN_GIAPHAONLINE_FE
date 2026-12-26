import { authService } from "@/shared/api/auth.service";
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys";
import { notify } from "@/shared/utils/notify";
import { useMutation, useQueryClient } from "@tanstack/vue-query";
import { t } from '@/shared/i18n'

export function useLogoutMutation() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: () => authService.logout(),

        onSuccess: () => {
            queryClient.setQueryData(QUERY_KEYS.AUTH.profile(), null);
            queryClient.removeQueries({ queryKey: QUERY_KEYS.AUTH.all });
            notify.success(t('logoutMutation.signedOutSuccessfully'));
            window.location.href = "/login";
        },
    });

    return {
        logout: mutation.mutateAsync,
        isLoggingOut: mutation.isPending,
    };
}