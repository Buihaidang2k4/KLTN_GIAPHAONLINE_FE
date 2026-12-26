/**
 * Hoạ tiết rồng, phượng, mây cho khung in gia phả. Tất cả được sinh bằng SVG, không dùng ảnh ngoài.
 */

export interface MotifColors {
    /** Màu thân chính */
    body: string
    /** Màu nhấn: bờm, kỳ, lông đuôi */
    accent: string
    /** Màu nét viền */
    line: string
}

type Point = { x: number; y: number }

const n = (value: number) => value.toFixed(1)

/** Rồng uốn lượn từ đầu (from) tới đuôi (to). `flip` đổi phía của kỳ lưng và bụng. */
export function dragon(from: Point, to: Point, colors: MotifColors, options: { width?: number; waves?: number; amp?: number; flip?: boolean } = {}) {
    const { width = 46, waves = 2.2, amp = 42, flip = false } = options
    const { body, accent, line } = colors
    const side = flip ? -1 : 1
    const dx = to.x - from.x
    const dy = to.y - from.y
    const length = Math.hypot(dx, dy)
    const ux = dx / length
    const uy = dy / length

    const spine = (t: number): Point => {
        const wave = Math.sin(t * Math.PI * 2 * waves) * amp * Math.min(1, t * 5) * side
        return { x: from.x + dx * t - uy * wave, y: from.y + dy * t + ux * wave }
    }
    const normal = (t: number): Point => {
        const a = spine(Math.max(0, t - 0.004))
        const b = spine(Math.min(1, t + 0.004))
        const size = Math.hypot(b.x - a.x, b.y - a.y) || 1
        return { x: (-(b.y - a.y) / size) * side, y: ((b.x - a.x) / size) * side }
    }
    const radius = (t: number) => (width / 2) * (t < 0.12 ? 0.8 + t * 1.7 : Math.max(0.08, 1 - Math.pow((t - 0.12) / 0.88, 1.4)))
    const at = (t: number, offset: number): Point => {
        const p = spine(t)
        const m = normal(t)
        return { x: p.x + m.x * offset, y: p.y + m.y * offset }
    }

    const steps = 90
    const upper: string[] = []
    const lower: string[] = []
    let spikes = ''
    let scales = ''
    for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const r = radius(t)
        const top = at(t, r)
        const bottom = at(t, -r)
        upper.push(`${n(top.x)} ${n(top.y)}`)
        lower.unshift(`${n(bottom.x)} ${n(bottom.y)}`)
        if (i % 3 === 1 && t < 0.93) {
            const tip = at(Math.min(1, t + 0.028), r + r * 0.85)
            const end = at(Math.min(1, t + 0.026), radius(t + 0.026))
            spikes += `M${n(top.x)} ${n(top.y)}Q${n(tip.x)} ${n(tip.y)} ${n(tip.x)} ${n(tip.y)}Q${n(end.x)} ${n(end.y)} ${n(end.x)} ${n(end.y)}Z`
        }
        if (i % 2 === 0 && t > 0.03 && t < 0.9) {
            for (const offset of [0.45, -0.05]) {
                const a = at(t, r * (offset + 0.3))
                const c = at(t + 0.02, r * offset)
                const b = at(t, r * (offset - 0.3))
                scales += `M${n(a.x)} ${n(a.y)}Q${n(c.x)} ${n(c.y)} ${n(b.x)} ${n(b.y)}`
            }
        }
    }

    const belly = Array.from({ length: 60 }, (_, i) => {
        const t = 0.03 + (i / 59) * 0.9
        const p = at(t, -radius(t) * 0.55)
        return `${n(p.x)} ${n(p.y)}`
    })

    let legs = ''
    for (const [t, direction] of [[0.2, -1], [0.34, 1], [0.6, -1], [0.74, 1]] as const) {
        const root = at(t, radius(t) * 0.6 * direction)
        const knee = at(t + 0.035, (radius(t) + width * 0.55) * direction)
        const foot = at(t - 0.005, (radius(t) + width * 0.95) * direction)
        legs += `<path d="M${n(root.x)} ${n(root.y)}Q${n(knee.x)} ${n(knee.y)} ${n(foot.x)} ${n(foot.y)}" fill="none" stroke="${line}" stroke-width="${n(width * 0.27)}" stroke-linecap="round"/>`
        legs += `<path d="M${n(root.x)} ${n(root.y)}Q${n(knee.x)} ${n(knee.y)} ${n(foot.x)} ${n(foot.y)}" fill="none" stroke="${body}" stroke-width="${n(width * 0.2)}" stroke-linecap="round"/>`
        const angle = (Math.atan2(foot.y - knee.y, foot.x - knee.x) * 180) / Math.PI
        const k = width / 46
        legs += `<g transform="translate(${n(foot.x)} ${n(foot.y)}) rotate(${n(angle)}) scale(${n(k)})" fill="${accent}" stroke="${line}" stroke-width="1">` +
            '<path d="M-2 -5Q14 -20 24 -10Q14 -12 7 -1ZM2 -3Q22 -8 27 4Q17 -2 7 4ZM0 3Q16 8 17 19Q10 9 -1 9ZM-4 2Q-2 15 -12 20Q-9 10 -9 4Z"/></g>'
    }

    const tail = spine(1)
    const before = spine(0.95)
    const tailAngle = (Math.atan2(tail.y - before.y, tail.x - before.x) * 180) / Math.PI
    const tailFan = `<g transform="translate(${n(tail.x)} ${n(tail.y)}) rotate(${n(tailAngle)}) scale(${n(width / 46)})" fill="${accent}" stroke="${line}" stroke-width="1.2">` +
        '<path d="M-8 0C10 -6 20 -30 48 -34C32 -24 34 -14 26 -8C42 -12 56 -8 68 2C50 -2 42 4 30 6C44 10 48 20 56 30C36 22 24 24 14 12C16 22 10 30 6 36C4 18 -2 10 -8 0Z"/></g>'

    const neck = spine(0.035)
    const headAngle = (Math.atan2(from.y - neck.y, from.x - neck.x) * 180) / Math.PI
    // Đầu vẽ trong hệ trục riêng, mõm hướng +x; lật dọc khi quay sang trái để sừng luôn ở trên
    const upsideDown = Math.abs(headAngle) > 90 ? -1 : 1
    const k = width / 46
    const head = `<g transform="translate(${n(from.x)} ${n(from.y)}) rotate(${n(headAngle)}) scale(${n(k)} ${n(k * upsideDown)})" stroke="${line}" stroke-width="1.6" stroke-linejoin="round">` +
        // bờm lửa
        `<path fill="${accent}" d="M4 -20C-16 -26 -26 -42 -52 -40C-36 -32 -40 -24 -28 -18C-46 -18 -56 -8 -66 4C-48 -4 -38 0 -30 2C-46 8 -46 22 -54 34C-34 22 -22 28 -8 20Z"/>` +
        // sừng
        `<path fill="${body}" d="M10 -22C2 -40 -12 -50 -34 -58C-20 -54 -10 -52 -4 -48C-6 -58 -12 -64 -20 -70C-4 -64 4 -54 6 -44C12 -36 18 -30 22 -24Z"/>` +
        // hàm dưới và lưỡi
        `<path fill="${body}" d="M-4 14C14 28 34 34 56 26C48 34 34 46 16 42C2 40 -8 30 -12 20Z"/>` +
        `<path fill="#b3261e" d="M10 16C26 20 40 18 52 24C36 30 20 28 10 16Z"/>` +
        // đầu, mõm, mũi
        `<path fill="${body}" d="M-14 -4C-12 -24 8 -32 26 -24C36 -30 44 -24 46 -18C54 -26 70 -24 72 -12C74 -2 66 2 58 0L62 10L52 6L46 14L40 6L32 13L28 5C16 10 0 20 -10 16Z"/>` +
        '<circle cx="24" cy="-13" r="8.5" fill="#fffaf0"/><circle cx="26" cy="-13" r="4" fill="#1c1410" stroke="none"/>' +
        `<path fill="none" stroke="${accent}" stroke-width="3.4" stroke-linecap="round" d="M12 -24C20 -34 32 -30 36 -22M64 -14C84 -26 92 -6 110 -18C118 -24 114 -34 106 -30M60 -4C76 6 74 26 92 32C104 36 110 26 102 22"/>` +
        `<path fill="${accent}" d="M-8 16C-10 30 -22 34 -30 46C-14 42 -8 40 -2 34C-2 44 -6 52 -12 60C4 52 8 42 8 34Z"/>` +
        '</g>'

    return `<g stroke-linejoin="round">` +
        `<path d="${spikes}" fill="${accent}" stroke="${line}" stroke-width="1"/>` +
        legs +
        `<path d="M${upper.join('L')}L${lower.join('L')}Z" fill="${body}" stroke="${line}" stroke-width="1.8"/>` +
        `<path d="${scales}" fill="none" stroke="${line}" stroke-width="1" opacity="0.65"/>` +
        `<path d="M${belly.join('L')}" fill="none" stroke="${accent}" stroke-width="${n(width * 0.13)}" stroke-dasharray="3 3" opacity="0.9"/>` +
        tailFan + head +
        '</g>'
}

/** Phượng xoè cánh, đầu quay sang phải trong khung 400x400; `mirror` để quay sang trái. */
export function phoenix(x: number, y: number, size: number, colors: MotifColors, mirror = false) {
    const { body, accent, line } = colors
    const k = size / 400

    // Năm dải lông đuôi dài, mỗi dải có nhánh lông tơ và một "mắt" ở ngọn
    const tails = [
        'M170 232C110 250 96 320 20 322',
        'M178 244C130 280 140 352 60 376',
        'M194 250C172 300 204 360 140 396',
        'M160 222C96 218 66 270 6 252',
        'M208 252C216 300 270 330 244 392',
    ].map((d, index) => {
        const [sx, sy, ax, ay, bx, by, ex, ey] = d.match(/-?\d+/g)!.map(Number) as [number, number, number, number, number, number, number, number]
        const point = (t: number) => ({
            x: (1 - t) ** 3 * sx + 3 * (1 - t) ** 2 * t * ax + 3 * (1 - t) * t ** 2 * bx + t ** 3 * ex,
            y: (1 - t) ** 3 * sy + 3 * (1 - t) ** 2 * t * ay + 3 * (1 - t) * t ** 2 * by + t ** 3 * ey,
        })
        let barbs = ''
        for (let i = 2; i < 13; i++) {
            const p = point(i / 14)
            const q = point((i + 1) / 14)
            const size2 = Math.hypot(q.x - p.x, q.y - p.y) || 1
            const tx = (q.x - p.x) / size2
            const ty = (q.y - p.y) / size2
            for (const s of [1, -1]) {
                barbs += `M${n(p.x)} ${n(p.y)}q${n(-ty * s * 10 + tx * 6)} ${n(tx * s * 10 + ty * 6)} ${n(-ty * s * 15 + tx * 20)} ${n(tx * s * 15 + ty * 20)}`
            }
        }
        const color = index % 2 ? accent : body
        return `<path d="${barbs}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>` +
            `<path d="${d}" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round"/>` +
            `<path d="${d}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round"/>` +
            `<ellipse cx="${ex}" cy="${ey}" rx="13" ry="9" fill="${accent}" stroke="${line}" stroke-width="2"/>` +
            `<circle cx="${ex}" cy="${ey}" r="4.5" fill="${body}" stroke="${line}"/>`
    }).join('')

    // Cánh: ba lớp lông xếp quạt
    const feather = (cx: number, cy: number, angle: number, len: number, w: number, fill: string) =>
        `<path transform="translate(${cx} ${cy}) rotate(${angle})" d="M0 0C${n(len * 0.3)} ${-w} ${n(len * 0.75)} ${-w} ${len} 0C${n(len * 0.75)} ${n(w * 0.7)} ${n(len * 0.3)} ${w} 0 0ZM${n(len * 0.1)} 0L${n(len * 0.82)} 0" fill="${fill}" stroke="${line}" stroke-width="1.6"/>`
    let wing = ''
    for (let i = 0; i < 9; i++) wing += feather(212, 204, -168 + i * 11, 168 - Math.abs(i - 4) * 9, 13, i % 2 ? accent : body)
    for (let i = 0; i < 7; i++) wing += feather(212, 206, -164 + i * 13, 108, 13, i % 2 ? body : accent)
    for (let i = 0; i < 5; i++) wing += feather(212, 208, -158 + i * 17, 62, 12, body)

    return `<g transform="translate(${n(x)} ${n(y)}) scale(${mirror ? -k : k} ${k})${mirror ? ' translate(-400 0)' : ''}" stroke-linejoin="round">` +
        tails + wing +
        `<path d="M160 230C172 190 220 186 246 204C262 184 262 150 284 128C292 120 310 118 318 130C300 132 290 146 290 166C290 200 276 244 232 256C200 264 170 252 160 230Z" fill="${body}" stroke="${line}" stroke-width="2"/>` +
        `<path d="M196 222q10 10 20 0q10 10 20 0q10 10 20 0M206 236q10 10 20 0q10 10 20 0M262 176q8 7 16 0M266 160q8 7 14 -2" fill="none" stroke="${accent}" stroke-width="3"/>` +
        // đầu, mỏ, mắt, mào
        `<path d="M284 128C286 108 312 102 322 118C332 120 344 124 356 134C340 134 330 136 318 136C306 142 290 142 284 128Z" fill="${body}" stroke="${line}" stroke-width="2"/>` +
        `<path d="M320 120C334 118 346 124 358 136C344 133 332 132 322 130Z" fill="${accent}" stroke="${line}" stroke-width="1.6"/>` +
        '<circle cx="307" cy="121" r="5" fill="#fffaf0" stroke="#1c1410"/><circle cx="308" cy="121" r="2.4" fill="#1c1410"/>' +
        `<path d="M296 110C280 92 282 68 302 58C292 76 298 90 308 102M290 114C266 104 252 84 258 62C266 86 282 94 298 106M286 122C262 122 240 112 234 92C252 108 270 108 288 114M300 140C302 158 294 170 282 176" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>` +
        `<circle cx="303" cy="56" r="6" fill="${accent}" stroke="${line}"/><circle cx="258" cy="59" r="5" fill="${accent}" stroke="${line}"/><circle cx="233" cy="89" r="5" fill="${accent}" stroke="${line}"/>` +
        '</g>'
}

/** Cụm mây cuộn kiểu vân mây truyền thống. */
export function cloud(x: number, y: number, scale: number, color: string, opacity = 0.85) {
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${scale})" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round" opacity="${opacity}">` +
        '<path d="M-52 14C-66 12 -64 -10 -46 -8C-46 -30 -14 -34 -8 -14C2 -34 36 -28 34 -6C54 -12 62 12 44 16ZM-40 4C-40 -8 -24 -6 -28 2M-4 -2C-6 -18 18 -18 14 -4C12 2 4 0 6 -6M36 6C36 -4 50 -2 46 6M-64 24H20M-30 33H56"/></g>'
}

/** Ngọc báu / mặt trời toả lửa. */
export function pearl(x: number, y: number, r: number, colors: MotifColors) {
    let flames = ''
    for (let i = 0; i < 8; i++) {
        flames += `<path transform="rotate(${i * 45})" d="M${-r * 0.35} ${-r * 1.15}Q${-r * 0.1} ${-r * 1.9} ${r * 0.45} ${-r * 2.1}Q${r * 0.1} ${-r * 1.55} ${r * 0.35} ${-r * 1.15}Z"/>`
    }
    return `<g transform="translate(${n(x)} ${n(y)})" fill="${colors.accent}" stroke="${colors.line}" stroke-width="1.2">${flames}` +
        `<circle r="${r}" fill="${colors.body}"/><circle r="${r * 0.62}" fill="none" stroke="${colors.accent}" stroke-width="2.5"/></g>`
}
