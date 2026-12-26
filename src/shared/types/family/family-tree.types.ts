import type { Gender } from '@/shared/constants/type.constants'
import type { LifeStatus } from '@/shared/constants/type.constants'
export type { Gender } from '@/shared/constants/type.constants'
export type { LifeStatus } from '@/shared/constants/type.constants'

export interface FamilyTreeNodeRes {
  id: number;
  fid?: number;
  mid?: number;
  pids?: number[];
  childs?: number[];
  generation?: number;
  personName: string;
  phoneNumber?: string;
  gender: Gender;
  avatarPath?: string;
  avatarUrl?: string;
  birthDate?: string;
  deathDate?: string;
  biography?: string;
  lifeStatus?: LifeStatus;
  originPlace?: string;
  placeOfResidence?: string;
  isInFamily: boolean;
  birthOrder?: number;
  childType?: number;
  hasGrave?: boolean;
  /** Ngày dương của lần giỗ kế tiếp. */
  memorialDate?: string;
  relations?: PartnerRelation[];
  tags: string;
}

export interface PartnerRelation {
  partnerId: number;
  relationType: number;
}

export interface ChildrenReq {
  partnerId?: number;
  children: {
    fullName: string;
    gender: Gender;
    birthDate?: string;
    birthOrder?: number;
    lifeStatus: LifeStatus;
    childType: number;
  }[];
}

export interface PersonRes {
  personId: number;
  familyCategoryId: number;
  rootPersonId?: number;
  fatherId?: number;
  motherId?: number;
  createdByAccountId: number;
  generation: number;
  birthOrder?: number;
  fullName: string;
  gender: Gender;
  phoneNumber?: string;
  birthDate?: string;
  deathDate?: string;
  originPlace?: string;
  placeOfResidence?: string;
  graveLocation?: string;
  lifeStatus: LifeStatus;
  avatarUrl?: string;
  biography?: string;
  slug?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersonReq {
  partnerId?: number;
  motherId?: number;
  childType?: number;
  relationType?: number;
  generation: number;
  birthOrder?: number;
  fullName: string;
  gender: Gender;
  phoneNumber?: string;
  birthDate?: string;
  deathDate?: string;
  originPlace?: string;
  placeOfResidence?: string;
  graveLocation?: string;
  lifeStatus: LifeStatus;
  avatar?: File;
  biography?: string;
  slug?: string;
}


