/**
 * 10 mẫu khung in gia phả. Mỗi mẫu = bảng màu + cách bố trí rồng phượng.
 * Mẫu nào có ảnh khung trong assets/print-frames thì dùng ảnh (xem PROMPTS.md ở đó), chưa có thì
 * buildFrameSvg vẽ khung bằng SVG. Tiêu đề và cây được vẽ đè lên ở print-render.ts.
 */
import { cloud, dragon, pearl, phoenix, type MotifColors } from './print-motifs'

export type PrintLayout = 'dragonSides' | 'dragonTop' | 'phoenixTop' | 'phoenixCorners' | 'dragonPhoenix' | 'royal'

export interface PrintTemplate {
    id: string
    layout: PrintLayout
    paper: string
    paperEdge: string
    frame: string
    frameAccent: string
    title: string
    motif: MotifColors
    /** Hai bên có câu đối */
    couplets?: boolean
}

export const PRINT_TEMPLATES: PrintTemplate[] = [
    { id: 'longPhung', layout: 'dragonPhoenix', paper: '#fbf1d8', paperEdge: '#ecd49c', frame: '#8d1f1b', frameAccent: '#b8892f', title: '#8d1f1b', motif: { body: '#c89a35', accent: '#b02a20', line: '#4a1a10' } },
    { id: 'royal', layout: 'royal', paper: '#8a1a17', paperEdge: '#4d0c0b', frame: '#e7c35f', frameAccent: '#f6e2a0', title: '#f8e3a1', motif: { body: '#e7c35f', accent: '#fff0bd', line: '#5a3506' } },
    { id: 'indigo', layout: 'dragonSides', paper: '#1d2c4d', paperEdge: '#0e1830', frame: '#d9b864', frameAccent: '#8fa6cf', title: '#f3dc98', motif: { body: '#d9b864', accent: '#f7eac0', line: '#2b2410' } },
    { id: 'dopaper', layout: 'phoenixCorners', paper: '#eee3c6', paperEdge: '#cdb98d', frame: '#4a3620', frameAccent: '#8d6b39', title: '#3a2815', motif: { body: '#8a6a3c', accent: '#5d4023', line: '#2c1d0e' }, couplets: true },
    { id: 'jade', layout: 'dragonTop', paper: '#e8f0e4', paperEdge: '#b9d0b8', frame: '#1f5c45', frameAccent: '#a88a3c', title: '#154634', motif: { body: '#2f8262', accent: '#c6a447', line: '#0d3224' } },
    { id: 'moon', layout: 'dragonTop', paper: '#f7ecd0', paperEdge: '#e2c88f', frame: '#7c2318', frameAccent: '#c59a3d', title: '#7c2318', motif: { body: '#b53a22', accent: '#d9a93a', line: '#47150b' }, couplets: true },
    { id: 'sun', layout: 'phoenixTop', paper: '#fff6e2', paperEdge: '#f0d6a0', frame: '#a4481c', frameAccent: '#d19a2e', title: '#8c3510', motif: { body: '#d2641f', accent: '#e8ad2c', line: '#5b2408' }, couplets: true },
    { id: 'wood', layout: 'dragonSides', paper: '#3d2616', paperEdge: '#1e1109', frame: '#c99a4b', frameAccent: '#7d5526', title: '#eecb85', motif: { body: '#c99a4b', accent: '#f0d59a', line: '#2a1607' } },
    { id: 'lotus', layout: 'phoenixTop', paper: '#fdf0ec', paperEdge: '#f0cfc7', frame: '#9c3d55', frameAccent: '#c89a55', title: '#8b2c46', motif: { body: '#c05672', accent: '#e0a243', line: '#5a1b2d' } },
    { id: 'ink', layout: 'dragonPhoenix', paper: '#ffffff', paperEdge: '#ededed', frame: '#161616', frameAccent: '#6a6a6a', title: '#111111', motif: { body: '#ffffff', accent: '#8a8a8a', line: '#111111' } },
]

export interface PageSize {
    width: number
    height: number
}

/** Vùng dành cho cây gia phả và vị trí tiêu đề, theo đơn vị của khung. */
export function layoutAreas(template: PrintTemplate, page: PageSize) {
    const { width, height } = page
    const sides = ['dragonSides', 'dragonPhoenix', 'royal'].includes(template.layout)
    const inset = sides ? 215 : template.couplets ? 160 : 85
    const top = ['dragonTop', 'phoenixTop'].includes(template.layout) ? 265 : 205
    const bottom = template.layout === 'royal' ? 165 : template.layout === 'phoenixCorners' ? 120 : 80
    return {
        content: { x: inset, y: top, width: width - inset * 2, height: height - top - bottom },
        titleY: 112,
    }
}

function border(template: PrintTemplate, { width: w, height: h }: PageSize) {
    const { frame, frameAccent } = template
    // Hồi văn lặp ở dải giữa hai đường khung
    const meander = (x: number, y: number, length: number, angle: number) => {
        const count = Math.floor(length / 30)
        const step = length / count
        let d = ''
        for (let i = 0; i < count; i++) d += `M${(i * step).toFixed(1)} 7V-7H${(i * step + step * 0.72).toFixed(1)}V3H${(i * step + step * 0.34).toFixed(1)}V-2M${(i * step).toFixed(1)} 7H${((i + 1) * step).toFixed(1)}`
        return `<path transform="translate(${x} ${y}) rotate(${angle})" d="${d}" fill="none" stroke="${frameAccent}" stroke-width="1.8"/>`
    }
    const corner = (x: number, y: number) =>
        `<g transform="translate(${x} ${y})"><rect x="-19" y="-19" width="38" height="38" fill="${template.paper}" stroke="${frame}" stroke-width="3"/>` +
        `<path d="M0 -13L13 0L0 13L-13 0Z" fill="${frameAccent}"/><circle r="4" fill="${frame}"/></g>`

    return `<rect x="14" y="14" width="${w - 28}" height="${h - 28}" fill="none" stroke="${frame}" stroke-width="7"/>` +
        `<rect x="46" y="46" width="${w - 92}" height="${h - 92}" fill="none" stroke="${frame}" stroke-width="2.5"/>` +
        meander(52, 32, w - 104, 0) + meander(w - 32, 52, h - 104, 90) + meander(w - 52, h - 32, w - 104, 180) + meander(32, h - 52, h - 104, 270) +
        corner(31, 31) + corner(w - 31, 31) + corner(31, h - 31) + corner(w - 31, h - 31)
}

function motifs(template: PrintTemplate, { width: w, height: h }: PageSize) {
    const m = template.motif
    const mist = template.frameAccent
    const sideDragon = (x: number, flip: boolean) =>
        dragon({ x, y: 190 }, { x, y: h - 130 }, m, { width: 50, waves: h > w ? 3 : 2.2, amp: 40, flip })

    switch (template.layout) {
        case 'dragonSides':
            return cloud(135, h - 100, 1.2, mist) + cloud(w - 135, h - 100, 1.2, mist) + cloud(250, 120, 1, mist) + cloud(w - 250, 120, 1, mist) +
                sideDragon(128, true) + sideDragon(w - 128, false)
        case 'royal':
            return sideDragon(128, true) + sideDragon(w - 128, false) +
                dragon({ x: w / 2 - 130, y: h - 108 }, { x: 250, y: h - 108 }, m, { width: 34, waves: 1.8, amp: 24 }) +
                dragon({ x: w / 2 + 130, y: h - 108 }, { x: w - 250, y: h - 108 }, m, { width: 34, waves: 1.8, amp: 24, flip: true }) +
                pearl(w / 2, h - 108, 20, m) + cloud(225, 115, 1.1, mist) + cloud(w - 225, 115, 1.1, mist)
        case 'dragonTop':
            return cloud(120, 215, 0.9, mist) + cloud(w - 120, 215, 0.9, mist) +
                dragon({ x: w / 2 - 300, y: 135 }, { x: 120, y: 140 }, m, { width: 44, waves: 1.6, amp: 34 }) +
                dragon({ x: w / 2 + 300, y: 135 }, { x: w - 120, y: 140 }, m, { width: 44, waves: 1.6, amp: 34, flip: true }) +
                pearl(w / 2, 215, 17, m)
        case 'phoenixTop':
            return cloud(w / 2 - 330, 215, 0.9, mist) + cloud(w / 2 + 330, 215, 0.9, mist) +
                phoenix(55, 40, 285, m) + phoenix(w - 340, 40, 285, m, true) + pearl(w / 2, 222, 16, m)
        case 'phoenixCorners':
            return phoenix(55, h - 350, 290, m) + phoenix(w - 345, h - 350, 290, m, true) +
                cloud(170, 130, 1.4, mist) + cloud(w - 170, 130, 1.4, mist) + cloud(w / 2, h - 90, 1.1, mist, 0.7)
        case 'dragonPhoenix':
            return sideDragon(130, true) +
                phoenix(w - 318, 165, 262, m, true) + phoenix(w - 322, h - 355, 262, m, true) +
                cloud(w - 140, h / 2 + 10, 1.3, mist) + cloud(135, h - 100, 1.1, mist) + cloud(265, 120, 1, mist)
    }
}

export function buildFrameSvg(template: PrintTemplate, page: PageSize, pixelWidth = page.width) {
    const { width: w, height: h } = page
    const pixelHeight = Math.round((pixelWidth * h) / w)
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(pixelWidth)}" height="${pixelHeight}" viewBox="0 0 ${w} ${h}">` +
        `<defs><radialGradient id="paper" cx="50%" cy="45%" r="72%"><stop offset="55%" stop-color="${template.paper}"/><stop offset="100%" stop-color="${template.paperEdge}"/></radialGradient></defs>` +
        `<rect width="${w}" height="${h}" fill="url(#paper)"/>` +
        border(template, page) + motifs(template, page) +
        '</svg>'
}

/** Tên tệp: `<id>.png` cho khổ ngang, `<id>-doc.png` cho khổ dọc (png, jpg hoặc webp). */
const ART_FILES = import.meta.glob<string>('@/assets/print-frames/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' })

const ART_URLS = new Map(
    Object.entries(ART_FILES).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')), url]),
)

export function frameArt(id: string, { width, height }: PageSize) {
    return ART_URLS.get(height > width ? `${id}-doc` : id)
}

/** Nếu mẫu chỉ có ảnh một chiều giấy thì in theo chiều đó để rồng phượng không bị bóp méo. */
export function orientFor(id: string, page: PageSize): PageSize {
    const turned = { width: page.height, height: page.width }
    return !frameArt(id, page) && frameArt(id, turned) ? turned : page
}

/** Với khung ảnh, tiêu đề, câu đối và cây đều nằm trong ô trống ở giữa ảnh. */
export function artAreas(template: PrintTemplate, page: PageSize) {
    const { width, height } = page
    const [left, top, right, bottom] = width > height ? [0.19, 0.15, 0.81, 0.82] : [0.245, 0.228, 0.755, 0.8]
    const panel = { x: width * left, y: height * top, width: width * (right - left), height: height * (bottom - top) }
    const titleSize = Math.min(58, panel.width * 0.065)
    const titleY = panel.y + titleSize * 1.7
    const contentTop = titleY + titleSize * 1.5
    const side = template.couplets ? 100 : 16
    return {
        panel,
        titleSize,
        titleY,
        content: { x: panel.x + side, y: contentTop, width: panel.width - side * 2, height: panel.y + panel.height - contentTop - 16 },
    }
}

export const svgToDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
