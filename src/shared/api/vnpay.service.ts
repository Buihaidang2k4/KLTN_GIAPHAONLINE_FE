import type { ApiResponse } from "@/shared/types/api-response.types";
import type { PaymentCreateRes, PurchaseQuote } from "@/shared/types/vnpay/vnpay.types";
import api from "@/shared/api/http-client";


export const vnpayService = {
    createPaymentUrl: async (
        familyId: number,
        subscriptionPlanId: number,
        bankCode: string
    ): Promise<ApiResponse<PaymentCreateRes>> => {
        const res = await api.post("/payments/vnpay", null, {
            params: {
                familyId: familyId,
                subscriptionPlanId: subscriptionPlanId,
                bankCode: bankCode
            }
        })
        return res.data;
    },

    getQuote: async (
        familyId: number,
        subscriptionPlanId: number
    ): Promise<ApiResponse<PurchaseQuote>> => {
        const res = await api.get("/payments/vnpay/quote", {
            params: { familyId, subscriptionPlanId }
        })
        return res.data;
    }

}
