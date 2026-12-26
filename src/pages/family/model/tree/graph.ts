/** Phép tính thuần trên dữ liệu cây: hậu duệ, trực hệ, đường nối hai người, lọc phần được hiển thị. */
export interface GraphNode {
    id: number
    fid?: number | null
    mid?: number | null
    pids?: number[]
    childs?: number[]
    generation?: number | null
}

export interface ViewOptions {
    /** Chỉ xem người này, con cháu và dâu rể. */
    rootId?: number | null
    /** Số đời tối đa tính từ đời cao nhất đang hiện; 0 là không giới hạn. */
    maxGenerations?: number
    collapsed?: ReadonlySet<number>
}

/** Bỏ dấu và chữ hoa để tìm "nguyen van an" ra "Nguyễn Văn An". */
export const normalizeText = (value: string) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim()

const childrenIndex = (nodes: GraphNode[]) => {
    const index = new Map<number, number[]>()
    for (const node of nodes) {
        for (const parent of [node.fid, node.mid]) {
            if (!parent) continue
            const list = index.get(parent) ?? []
            list.push(node.id)
            index.set(parent, list)
        }
    }
    return index
}

const partnersIndex = (nodes: GraphNode[]) => {
    const index = new Map<number, Set<number>>()
    const link = (a: number, b: number) => index.set(a, (index.get(a) ?? new Set()).add(b))
    for (const node of nodes) {
        for (const partner of node.pids ?? []) {
            link(node.id, partner)
            link(partner, node.id)
        }
    }
    return index
}

/** Con cháu của một người, không gồm chính họ. */
export const descendantsOf = (nodes: GraphNode[], id: number) => {
    const children = childrenIndex(nodes)
    const result = new Set<number>()
    const queue = [id]
    while (queue.length) {
        for (const child of children.get(queue.pop()!) ?? []) {
            if (result.has(child)) continue
            result.add(child)
            queue.push(child)
        }
    }
    return result
}

/** Trực hệ: chính người đó và mọi tổ tiên. */
export const lineOf = (nodes: GraphNode[], id: number) => {
    const byId = new Map(nodes.map((n) => [n.id, n]))
    const result = new Set<number>()
    const queue = [id]
    while (queue.length) {
        const node = byId.get(queue.pop()!)
        if (!node || result.has(node.id)) continue
        result.add(node.id)
        if (node.fid) queue.push(node.fid)
        if (node.mid) queue.push(node.mid)
    }
    return result
}

/** Đường ngắn nhất giữa hai người qua quan hệ cha mẹ, con, vợ chồng; rỗng nếu không nối được. */
export const pathBetween = (nodes: GraphNode[], from: number, to: number): number[] => {
    const byId = new Map(nodes.map((n) => [n.id, n]))
    if (!byId.has(from) || !byId.has(to)) return []
    const children = childrenIndex(nodes)
    const partners = partnersIndex(nodes)
    const previous = new Map<number, number>([[from, from]])
    const queue = [from]
    for (let i = 0; i < queue.length; i++) {
        const id = queue[i]!
        if (id === to) break
        const node = byId.get(id)!
        const neighbours = [node.fid, node.mid, ...(children.get(id) ?? []), ...(partners.get(id) ?? [])]
        for (const next of neighbours) {
            if (!next || previous.has(next) || !byId.has(next)) continue
            previous.set(next, id)
            queue.push(next)
        }
    }
    if (!previous.has(to)) return []
    const path = [to]
    while (path[0] !== from) path.unshift(previous.get(path[0]!)!)
    return path
}

/** Lọc những người được hiển thị và gỡ các liên kết trỏ tới người đã ẩn. */
export function visibleNodes<T extends GraphNode>(nodes: T[], options: ViewOptions): T[] {
    const partners = partnersIndex(nodes)
    let visible = new Set(nodes.map((n) => n.id))

    if (options.rootId && visible.has(options.rootId)) {
        const family = new Set([options.rootId, ...descendantsOf(nodes, options.rootId)])
        visible = new Set(family)
        for (const id of family) partners.get(id)?.forEach((p) => visible.add(p))
    }

    for (const id of options.collapsed ?? []) {
        const hidden = descendantsOf(nodes, id)
        for (const child of hidden) {
            visible.delete(child)
            // Dâu rể chỉ ẩn khi không thuộc chính cặp đang thu gọn
            partners.get(child)?.forEach((p) => {
                if (p !== id && !partners.get(id)?.has(p)) visible.delete(p)
            })
        }
    }

    if (options.maxGenerations) {
        const generations = nodes.filter((n) => visible.has(n.id) && n.generation != null).map((n) => n.generation!)
        const limit = Math.min(...generations) + options.maxGenerations - 1
        for (const node of nodes) if (node.generation != null && node.generation > limit) visible.delete(node.id)
    }

    return nodes
        .filter((n) => visible.has(n.id))
        .map((n) => ({
            ...n,
            fid: n.fid && visible.has(n.fid) ? n.fid : null,
            mid: n.mid && visible.has(n.mid) ? n.mid : null,
            pids: (n.pids ?? []).filter((id) => visible.has(id)),
            childs: (n.childs ?? []).filter((id) => visible.has(id)),
        }))
}

/** Số ngày từ hôm nay tới ngày {@code yyyy-mm-dd}; null nếu không có ngày hoặc ngày đã qua. */
export const daysUntil = (date?: string | null, today = new Date()) => {
    if (!date) return null
    const [y, m, d] = date.split('-').map(Number)
    const days = Math.round((Date.UTC(y!, m! - 1, d!) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000)
    return days >= 0 ? days : null
}
