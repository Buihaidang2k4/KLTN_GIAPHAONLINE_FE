/** Ghép khung, tiêu đề và cây gia phả lên canvas; xuất PDF / PNG. */
import { artAreas, buildFrameSvg, frameArt, layoutAreas, orientFor, svgToDataUrl, type PageSize, type PrintTemplate } from './print-templates'

export interface TreeSnapshot {
    svg: string
    width: number
    height: number
}

export interface PrintText {
    title: string
    subtitle: string
    couplets: [string, string]
}

export type PaperSize = 'A3' | 'A2' | 'A1' | 'A0'

/** Cạnh dài và cạnh ngắn (mm). */
const PAPER_MM: Record<PaperSize, [number, number]> = { A3: [420, 297], A2: [594, 420], A1: [841, 594], A0: [1189, 841] }

/** Giới hạn cạnh dài của ảnh để trình duyệt không hết bộ nhớ canvas. */
const MAX_PIXELS = 7000

const FONT = "'Noto Serif', 'Times New Roman', Georgia, serif"

/** Khung 1600 x 1131 (tỉ lệ giấy A); cây cao hơn rộng thì xoay dọc. */
export function pageFor(tree: TreeSnapshot | null, template: PrintTemplate): PageSize {
    const page = tree && tree.height > tree.width * 1.05 ? { width: 1131, height: 1600 } : { width: 1600, height: 1131 }
    return orientFor(template.id, page)
}

function loadImage(src: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error('Cannot render SVG'))
        img.src = src
    })
}

export async function renderPrint(template: PrintTemplate, tree: TreeSnapshot, text: PrintText, pixelWidth: number) {
    await Promise.all([
        document.fonts.load(`700 40px ${FONT}`, text.title),
        document.fonts.load(`italic 400 20px ${FONT}`, text.subtitle),
    ])

    const page = pageFor(tree, template)
    const scale = pixelWidth / page.width
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(pixelWidth)
    canvas.height = Math.round(page.height * scale)
    const ctx = canvas.getContext('2d')!

    const art = frameArt(template.id, page)
    const frame = art ?? svgToDataUrl(buildFrameSvg(template, page, pixelWidth))
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(await loadImage(frame), 0, 0, canvas.width, canvas.height)
    ctx.scale(scale, scale)

    const inPanel = art ? artAreas(template, page) : null
    const { content, titleY } = inPanel ?? layoutAreas(template, page)
    const titleSize = inPanel?.titleSize ?? 62
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = template.title
    const maxTitle = inPanel ? inPanel.panel.width * 0.74 : page.width - (template.layout === 'phoenixTop' || template.layout === 'dragonTop' ? 640 : 440)
    ctx.font = `700 ${titleSize}px ${FONT}`
    ctx.fillText(text.title.toLocaleUpperCase(), page.width / 2, titleY, maxTitle)
    ctx.font = `italic 400 ${titleSize * 0.45}px ${FONT}`
    ctx.fillText(text.subtitle, page.width / 2, titleY + titleSize * 0.77, maxTitle)
    ctx.fillRect(page.width / 2 - 90, titleY + titleSize * 1.06, 180, 2)

    if (template.couplets) {
        // Câu đối viết dọc, mỗi chữ một hàng; phượng góc thì đặt cao hơn để khỏi đè
        const usable = inPanel ? content.height - 40 : page.height - (template.layout === 'phoenixCorners' ? 560 : template.layout === 'phoenixTop' ? 500 : 420)
        text.couplets.forEach((line, index) => {
            const words = line.split(/\s+/).filter(Boolean)
            if (!words.length) return
            const edge = inPanel ? inPanel.panel.x + 56 : 110
            const x = index === 0 ? page.width - edge : edge
            const step = Math.min(64, usable / words.length)
            const top = inPanel ? content.y + 14 : template.layout === 'phoenixTop' ? 350 : 250
            ctx.fillStyle = template.frame
            ctx.fillRect(x - 42, top - 14, 84, step * words.length + 28)
            ctx.fillStyle = template.paper
            ctx.font = `700 ${Math.min(26, step * 0.5)}px ${FONT}`
            words.forEach((word, i) => ctx.fillText(word, x, top + step * i + step * 0.66, 76))
        })
    }

    // Cây: co vừa vùng nội dung, rasterize đúng kích thước đích để nét
    const fit = Math.min(content.width / tree.width, content.height / tree.height, 1.6)
    const width = tree.width * fit
    const height = tree.height * fit
    const sized = tree.svg.replace(/<svg[^>]*>/, (root) => root
        .replace(/\swidth="[^"]*"/, ` width="${Math.ceil(width * scale)}"`)
        .replace(/\sheight="[^"]*"/, ` height="${Math.ceil(height * scale)}"`))
    const blobUrl = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml;charset=utf-8' }))
    try {
        const image = await loadImage(blobUrl)
        const x = content.x + (content.width - width) / 2
        const y = content.y + (content.height - height) / 2
        // Trên nền tối, lót một tờ giấy sáng để đường nối và thẻ dễ đọc
        ctx.fillStyle = 'rgba(248, 240, 220, 0.94)'
        if (isDark(template.paper)) ctx.fillRect(x - 14, y - 14, width + 28, height + 28)
        ctx.drawImage(image, x, y, width, height)
    } finally {
        URL.revokeObjectURL(blobUrl)
    }
    return canvas
}

function isDark(hex: string) {
    const value = parseInt(hex.slice(1), 16)
    return ((value >> 16) * 299 + ((value >> 8) & 255) * 587 + (value & 255) * 114) / 1000 < 128
}

export async function downloadPrint(format: 'pdf' | 'png', paper: PaperSize, template: PrintTemplate, tree: TreeSnapshot, text: PrintText, fileName: string) {
    const page = pageFor(tree, template)
    const landscape = page.width > page.height
    const [long, short] = PAPER_MM[paper]
    const longPixels = Math.min(MAX_PIXELS, Math.round((long / 25.4) * 200))
    const pixelWidth = landscape ? longPixels : Math.round((longPixels * page.width) / page.height)
    const canvas = await renderPrint(template, tree, text, pixelWidth)

    if (format === 'pdf') {
        const { jsPDF } = await import('jspdf')
        const [w, h] = landscape ? [long, short] : [short, long]
        const pdf = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: [w, h] })
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, w, h)
        pdf.save(`${fileName}-${paper}.pdf`)
        return
    }

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('Cannot create PNG')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${fileName}-${paper}.png`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}
