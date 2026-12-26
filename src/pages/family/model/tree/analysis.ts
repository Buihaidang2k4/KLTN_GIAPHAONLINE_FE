/** Kiểm tra dữ liệu, thống kê theo nhánh và dòng đời, tính trên dữ liệu cây đã tải. */
import { LIFE_STATUS } from '@/shared/constants/type.constants'
import { descendantsOf, normalizeText, type GraphNode } from './graph'

export interface PersonNode extends GraphNode {
    personName: string
    birthDate?: string | null
    deathDate?: string | null
    memorialDate?: string | null
    lifeStatus?: number
    isInFamily?: boolean
}

export type IssueType =
    | 'deathBeforeBirth' | 'childBeforeParent' | 'youngParent' | 'oldParent' | 'tooOld'
    | 'duplicate' | 'missingBirth' | 'missingDeath' | 'aliveWithDeath'

export interface Issue {
    type: IssueType
    personId: number
    name: string
    /** Người liên quan (cha, mẹ hoặc bản ghi trùng). */
    other?: string
    /** Lỗi chắc chắn sai; còn lại là thiếu hoặc nên xem lại. */
    severe: boolean
}

/** Năm trong chuỗi ngày, dù là yyyy-mm-dd hay dd/mm/yyyy. */
export const yearOf = (date?: string | null) => {
    const match = date?.match(/\d{4}/)
    return match ? Number(match[0]) : null
}

export function findIssues(nodes: PersonNode[], today = new Date()): Issue[] {
    const byId = new Map(nodes.map((n) => [n.id, n]))
    const issues: Issue[] = []
    const add = (type: IssueType, person: PersonNode, severe: boolean, other?: string) =>
        issues.push({ type, personId: person.id, name: person.personName, severe, other })
    const seen = new Map<string, PersonNode>()

    for (const person of nodes) {
        const birth = yearOf(person.birthDate)
        const death = yearOf(person.deathDate)
        const deceased = person.lifeStatus === LIFE_STATUS.DECEASED

        if (birth && death && death < birth) add('deathBeforeBirth', person, true)
        if (death && person.lifeStatus === LIFE_STATUS.ALIVE) add('aliveWithDeath', person, true)
        if (birth && !death && !deceased && today.getFullYear() - birth > 110) add('tooOld', person, false)
        if (!birth) add('missingBirth', person, false)
        if (deceased && !death && !person.memorialDate) add('missingDeath', person, false)

        for (const parentId of [person.fid, person.mid]) {
            const parent = parentId ? byId.get(parentId) : undefined
            const parentBirth = yearOf(parent?.birthDate)
            if (!parent || !birth || !parentBirth) continue
            const age = birth - parentBirth
            if (age <= 0) add('childBeforeParent', person, true, parent.personName)
            else if (age < 14) add('youngParent', person, false, parent.personName)
            else if (age > 70) add('oldParent', person, false, parent.personName)
        }

        // Trùng tên và cùng năm sinh thì có thể một người bị nhập hai lần
        const key = `${normalizeText(person.personName)}|${birth ?? ''}`
        const first = seen.get(key)
        if (first && birth) add('duplicate', person, false, first.personName)
        else seen.set(key, person)
    }
    return issues.sort((a, b) => Number(b.severe) - Number(a.severe) || a.name.localeCompare(b.name, 'vi'))
}

export interface BranchStat {
    personId: number
    name: string
    members: number
    generations: number
    alive: number
    deceased: number
}

/** Mỗi người con của cụ tổ (người có nhiều hậu duệ nhất trong số không có cha mẹ) là một chi. */
export function branchStats(nodes: PersonNode[]): { ancestor: string; branches: BranchStat[] } {
    const roots = nodes.filter((n) => !n.fid && !n.mid)
    const ancestor = roots
        .map((n) => ({ n, size: descendantsOf(nodes, n.id).size }))
        .sort((a, b) => b.size - a.size)[0]?.n
    if (!ancestor) return { ancestor: '', branches: [] }

    const branches = nodes
        .filter((n) => n.fid === ancestor.id || n.mid === ancestor.id)
        .map((child) => {
            const ids = new Set([child.id, ...descendantsOf(nodes, child.id)])
            const members = nodes.filter((n) => ids.has(n.id))
            const generations = new Set(members.map((n) => n.generation).filter((g) => g != null))
            return {
                personId: child.id,
                name: child.personName,
                members: members.length,
                generations: generations.size,
                alive: members.filter((n) => n.lifeStatus === LIFE_STATUS.ALIVE).length,
                deceased: members.filter((n) => n.lifeStatus === LIFE_STATUS.DECEASED).length,
            }
        })
        .sort((a, b) => b.members - a.members)
    return { ancestor: ancestor.personName, branches }
}

export interface LifeEvent {
    year: number
    type: 'born' | 'child' | 'died'
    name?: string
    age: number | null
}

/** Các mốc đời có năm: sinh, sinh con, mất. */
export function timelineOf(person: PersonNode, nodes: PersonNode[]): LifeEvent[] {
    const birth = yearOf(person.birthDate)
    const death = yearOf(person.deathDate)
    const age = (year: number) => (birth ? year - birth : null)
    const events: LifeEvent[] = []
    if (birth) events.push({ year: birth, type: 'born', age: null })
    for (const child of nodes) {
        const year = yearOf(child.birthDate)
        if (year && (child.fid === person.id || child.mid === person.id)) {
            events.push({ year, type: 'child', name: child.personName, age: age(year) })
        }
    }
    if (death) events.push({ year: death, type: 'died', age: age(death) })
    return events.sort((a, b) => a.year - b.year)
}
