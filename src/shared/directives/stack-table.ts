import type { Directive } from 'vue'

/** Chép tiêu đề cột vào từng ô để trên điện thoại mỗi dòng hiện thành một thẻ (style ở global.css). */
const label = (table: HTMLTableElement) => {
    const headers = Array.from(table.tHead?.rows[0]?.cells ?? [], (cell) => cell.textContent?.trim() ?? '')
    for (const body of Array.from(table.tBodies)) {
        for (const row of Array.from(body.rows)) {
            Array.from(row.cells).forEach((cell, index) => {
                const text = cell.colSpan > 1 ? '' : (headers[index] ?? '')
                if (text && text !== '#') cell.setAttribute('data-label', text)
                else cell.removeAttribute('data-label')
            })
        }
    }
}

export const stackTable: Directive<HTMLTableElement> = {
    mounted(table) {
        table.classList.add('stack-table')
        label(table)
    },
    updated: label,
}
