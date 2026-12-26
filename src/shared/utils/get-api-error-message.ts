import axios from "axios";
import { t } from "@/shared/i18n";

type ApiErrorPayload = {
    code?: number;
    message?: string;
    data?: unknown;
};

/** Lỗi không lường trước ở máy chủ: dùng câu chung phía FE theo HTTP status. */
const UNEXPECTED_ERROR_CODE = 9999;

const FALLBACK_BY_STATUS: Record<number, string> = {
    400: "errors.http.badRequest",
    401: "errors.http.unauthorized",
    403: "errors.http.forbidden",
    404: "errors.http.notFound",
    409: "errors.http.conflict",
    410: "errors.http.gone",
    413: "errors.http.tooLarge",
    422: "errors.http.unprocessable",
    429: "errors.http.tooMany",
    500: "errors.http.server",
};

/**
 * Câu báo lỗi hiển thị cho người dùng. Máy chủ đã dịch `message` theo header
 * Accept-Language, nên FE không giữ bảng mã lỗi riêng.
 */
export function getApiErrorMessage(error: unknown): string {
    if (!axios.isAxiosError(error)) return t("errors.unexpected");
    if (!error.response) return t("errors.network");

    const data = error.response.data as ApiErrorPayload | undefined;

    // Lỗi kiểm tra dữ liệu: hiện lý do của trường đầu tiên
    const firstField = Array.isArray(data?.data) ? data.data[0] : undefined;
    if (typeof firstField?.message === "string") return firstField.message;

    if (typeof data?.code === "number" && data.code !== UNEXPECTED_ERROR_CODE && data.message?.trim()) {
        return data.message;
    }

    return t(FALLBACK_BY_STATUS[error.response.status] ?? "errors.unexpected");
}
