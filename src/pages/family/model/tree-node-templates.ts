/**
 * Thẻ thành viên trên cây gia phả (template SVG của Balkan FamilyTree), phong cách giấy cổ:
 * khung kép, chân dung vòm, biển tên. Nam dùng màu chàm, nữ dùng màu son.
 */

/**
 * Thẻ thành viên trên cây gia phả (template SVG của Balkan FamilyTree).
 * Một điểm nhấn duy nhất: mảng màu đáy cong như mái đình (nam chàm, nữ son), chân dung tròn viền vàng
 * vắt trên đường cong; phần còn lại để nền giấy sạch cho tên và năm sinh.
 */

const WIDTH = 188
const HEIGHT = 222
const CENTER = WIDTH / 2
const AVATAR_Y = 84
const AVATAR_R = 45
const FONT = "'Noto Serif', 'Times New Roman', Georgia, serif"

const PAPER = '#fdf9f0'
const GOLD = '#c2a05a'
const INK = '#2f2418'
const MUTED = '#7a6a55'

const GEAR =
    'M12 7.6c.32 0 .63.03.93.1l.42-1.08c.07-.18.27-.28.45-.2l1.05.44c.18.08.27.28.2.46l-.46 1.05c.48.33.9.75 1.23 1.23l1.05-.46c.18-.08.39 0 .46.2l.44 1.05c.08.18-.02.39-.2.45l-1.08.42c.06.3.1.61.1.93s-.04.63-.1.93l1.08.42c.18.07.28.27.2.45l-.44 1.05c-.07.18-.28.27-.46.2l-1.05-.46c-.33.48-.75.9-1.23 1.23l.46 1.05c.08.18 0 .39-.2.46l-1.05.44c-.18.08-.39-.02-.45-.2l-.42-1.08c-.3.06-.61.1-.93.1s-.63-.04-.93-.1l-.42 1.08c-.07.18-.27.28-.45.2l-1.05-.44c-.18-.07-.27-.28-.2-.46l.46-1.05c-.48-.33-.9-.75-1.23-1.23l-1.05.46c-.18.08-.39 0-.46-.2l-.44-1.05c-.08-.18.02-.39.2-.45l1.08-.42c-.06-.3-.1-.61-.1-.93s.04-.63.1-.93l-1.08-.42c-.18-.07-.28-.27-.2-.45l.44-1.05c.07-.18.28-.27.46-.2l1.05.46c.33-.48.75-.9 1.23-1.23l-.46-1.05c-.08-.18 0-.39.2-.46l1.05-.44c.18-.08.39.02.45.2l.42 1.08c.3-.07.61-.1.93-.1Zm0 2.7a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z'

interface Palette {
    id: string
    main: string
}

const MALE: Palette = { id: 'male', main: '#27486b' }
const FEMALE: Palette = { id: 'female', main: '#98352d' }

const text = (size: number, weight: number) => `font-size:${size}px;font-weight:${weight};font-family:${FONT};`

function buildTemplate(FamilyTree: any, palette: Palette, generationLabel: string) {
    const { id, main } = palette
    const template = Object.assign({}, FamilyTree.templates.base)
    template.size = [WIDTH, HEIGHT]

    template.defs = `
      <clipPath id="avatar-${id}" clipPathUnits="userSpaceOnUse">
        <circle cx="${CENTER}" cy="${AVATAR_Y}" r="${AVATAR_R}"></circle>
      </clipPath>
      <style>
        .menu-button:hover .menu-bg { opacity: 0.22; }
      </style>
    `

    const crown = `M0 14Q0 0 14 0H${WIDTH - 14}Q${WIDTH} 0 ${WIDTH} 14V66Q${CENTER} 104 0 66Z`

    template.node =
        // bóng đổ bằng hình phẳng để ảnh xuất PNG/PDF giữ đúng
        `<rect x="0" y="4" width="${WIDTH}" height="${HEIGHT}" rx="14" fill="#3b2a17" opacity="0.14"></rect>` +
        `<rect x="0" y="0" width="${WIDTH}" height="${HEIGHT}" rx="14" fill="${PAPER}"></rect>` +
        `<path d="${crown}" fill="${main}"></path>` +
        `<path d="M0 71Q${CENTER} 109 ${WIDTH} 71" fill="none" stroke="${GOLD}" stroke-width="1.5"></path>` +
        `<rect x="0.5" y="0.5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="14" fill="none" stroke="${main}" stroke-opacity="0.35"></rect>` +
        `<g class="menu-button" style="cursor:pointer;pointer-events:all;" transform="translate(${WIDTH - 34}, 8)" data-ctrl-n-menu-id="{id}">` +
        `<circle class="menu-bg" cx="12" cy="12" r="12" fill="#ffffff" opacity="0"/>` +
        `<path fill="${PAPER}" d="${GEAR}"/>` +
        '</g>'

    template.clip_0 = ''
    template.img_0 =
        `<circle cx="${CENTER}" cy="${AVATAR_Y}" r="${AVATAR_R + 4}" fill="${PAPER}"></circle>` +
        `<image preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar-${id})" x="${CENTER - AVATAR_R}" y="${AVATAR_Y - AVATAR_R}" width="${AVATAR_R * 2}" height="${AVATAR_R * 2}" xlink:href="{val}"></image>` +
        `<circle cx="${CENTER}" cy="${AVATAR_Y}" r="${AVATAR_R + 3}" fill="none" stroke="${GOLD}" stroke-width="2"></circle>`

    template.field_0 =
        `<text data-width="${WIDTH - 16}" data-text-overflow="ellipsis" style="${text(15.5, 700)}" fill="${INK}" x="${CENTER}" y="161" text-anchor="middle" pointer-events="none">{val}</text>`
    template.field_1 =
        `<text style="${text(12.5, 400)}" fill="${MUTED}" x="${CENTER}" y="184" text-anchor="middle" pointer-events="none">{val}</text>`
    template.field_2 =
        `<text style="${text(11.5, 400)}font-style:italic;" fill="${main}" x="${CENTER}" y="205" text-anchor="middle" pointer-events="none">{val}</text>`
    template.field_gen =
        `<text style="${text(12, 700)}" fill="${PAPER}" x="14" y="24">${generationLabel} {val}</text>`
    template.nodeMenuButton =
        `<g style="cursor:pointer;" transform="matrix(1,0,0,1,${WIDTH - 34},8)" data-ctrl-n-menu-id="{id}">` +
        '<rect x="0" y="0" fill="transparent" width="24" height="24"></rect>' +
        '</g>'

    return template
}

export function registerTreeTemplates(FamilyTree: any, generationLabel: string) {
    FamilyTree.templates.john = buildTemplate(FamilyTree, MALE, generationLabel)
    FamilyTree.templates.jane = buildTemplate(FamilyTree, FEMALE, generationLabel)
}
