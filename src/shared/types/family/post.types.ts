import type { FamilyPostStatus } from '@/shared/constants/type.constants'
import type { FamilyPostType } from '@/shared/constants/type.constants'
import type { PageParams } from "@/shared/types/page-response.types";

export type { FamilyPostStatus } from '@/shared/constants/type.constants'

export type { FamilyPostType } from '@/shared/constants/type.constants'

export interface FamilyPostReq {
    title: string;
    content: string;
    /** null = không phân loại */
    categoryId: number | null;
    status: FamilyPostStatus;
    postType?: FamilyPostType;
    /** Chỉ dùng khi sửa: bỏ ảnh đại diện mà không tải ảnh mới. */
    removeThumbnail?: boolean;
}

export interface FamilyPostRes {
    familyPostId: number;
    familyId: number;
    categoryId: number | null;
    categoryName: string | null;
    title: string;
    excerpt: string;
    /** Chỉ có khi đọc một bài, danh sách trả null. */
    content: string | null;
    thumbnailUrl: string | null;
    postType: FamilyPostType;
    status: FamilyPostStatus;
    publishedAt: string | null;
    createdByAccountId: number;
    createdByAccountName: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface FamilyPostFilter extends PageParams {
    categoryId?: number | null;
    status?: FamilyPostStatus | null;
    keyword?: string;
}
