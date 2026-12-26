/** Đọc tệp Excel/CSV thành danh sách người để nhập vào cây. */
import type { ImportRow } from '@/shared/api/tree-extra.service'
import { normalizeText } from './graph'

export const IMPORT_COLUMNS = ['ref', 'fullName', 'gender', 'birthDate', 'deathDate', 'fatherRef', 'motherRef', 'spouseRef'] as const

export interface ParsedRow extends ImportRow {
    /** Số dòng trong tệp, để người dùng tìm lại. */
    line: number
    error?: 'noRef' | 'noName' | 'duplicateRef' | 'badDate' | 'unknownRef'
}

/** Nhận dd/mm/yyyy, yyyy-mm-dd, chỉ năm, hoặc ô ngày của Excel; trả về yyyy-mm-dd, null nếu sai. */
export function toIsoDate(value: unknown): string | null | undefined {
    if (value === undefined || value === null || String(value).trim() === '') return undefined
    if (value instanceof Date) {
        const local = new Date(value.getTime() + 12 * 3600_000)
        return local.toISOString().slice(0, 10)
    }
    const text = String(value).trim()
    const parts = text.match(/^(\d{4})$/) ? [text, '1', '1']
        : text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)?.slice(1)
        ?? text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/)?.slice(1).reverse()
    if (!parts) return null
    const [y, m, d] = parts.map(Number) as [number, number, number]
    const date = new Date(Date.UTC(y, m - 1, d))
    if (date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null
    return date.toISOString().slice(0, 10)
}

const genderOf = (value: unknown) => {
    const text = normalizeText(String(value ?? ''))
    if (['nam', 'male', 'm', '1'].includes(text)) return 1
    if (['nu', 'female', 'f', '2'].includes(text)) return 2
    return 3
}

/** Dòng đầu là tiêu đề, các cột theo đúng thứ tự của tệp mẫu. */
export function parseRows(table: unknown[][]): ParsedRow[] {
    const cell = (row: unknown[], i: number) => String(row[i] ?? '').trim() || undefined
    const rows: ParsedRow[] = table.slice(1)
        .map((row, index) => ({ row, line: index + 2 }))
        .filter(({ row }) => row.some((v) => String(v ?? '').trim()))
        .map(({ row, line }) => {
            const birth = toIsoDate(row[3])
            const death = toIsoDate(row[4])
            return {
                line,
                ref: cell(row, 0) ?? '',
                fullName: cell(row, 1) ?? '',
                gender: genderOf(row[2]),
                birthDate: birth ?? undefined,
                deathDate: death ?? undefined,
                fatherRef: cell(row, 5),
                motherRef: cell(row, 6),
                spouseRef: cell(row, 7),
                error: birth === null || death === null ? 'badDate' : undefined,
            }
        })
    const refs = new Set(rows.map((r) => r.ref))
    const seen = new Set<string>()
    for (const row of rows) {
        if (!row.ref) row.error = 'noRef'
        else if (!row.fullName) row.error = 'noName'
        else if (seen.has(row.ref)) row.error = 'duplicateRef'
        else if ([row.fatherRef, row.motherRef, row.spouseRef].some((ref) => ref && !refs.has(ref))) row.error = 'unknownRef'
        seen.add(row.ref)
    }
    return rows
}
