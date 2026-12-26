import { LIFE_STATUS } from '@/shared/constants/type.constants'
import { daysUntil } from './graph'

export const HIGHLIGHTS = [
    { value: '', label: 'treePlus.hlNone' },
    { value: 'alive', label: 'treePlus.hlAlive' },
    { value: 'deceased', label: 'treePlus.hlDeceased' },
    { value: 'inlaw', label: 'treePlus.hlInLaw' },
    { value: 'memorial', label: 'treePlus.hlMemorial' },
    { value: 'grave', label: 'treePlus.hlGrave' },
] as const

export type Highlight = (typeof HIGHLIGHTS)[number]['value']

export const MEMORIAL_WINDOW_DAYS = 30

export const matchesHighlight = (node: any, highlight: Highlight) => {
    switch (highlight) {
        case 'alive':
            return node.lifeStatus === LIFE_STATUS.ALIVE
        case 'deceased':
            return node.lifeStatus === LIFE_STATUS.DECEASED
        case 'inlaw':
            return node.isInFamily === false
        case 'memorial': {
            const days = daysUntil(node.memorialDate)
            return days !== null && days <= MEMORIAL_WINDOW_DAYS
        }
        case 'grave':
            return !!node.hasGrave
        default:
            return false
    }
}
