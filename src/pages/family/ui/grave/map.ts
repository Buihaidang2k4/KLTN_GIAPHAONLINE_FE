import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export const VIETNAM: L.LatLngTuple = [16.05, 106.2]

export const createMap = (element: HTMLElement) => {
    const map = L.map(element).setView(VIETNAM, 5)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)
    return map
}

export const pin = (color: string) =>
    L.divIcon({
        className: '',
        html: `<span style="display:block;width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 18],
    })

/** Đọc toạ độ từ chuỗi "vĩ độ, kinh độ" hoặc đường link Google Maps đầy đủ (link rút gọn không chứa toạ độ). */
export const parseCoordinates = (input: string): L.LatLngTuple | null => {
    const text = input.trim()
    const number = String.raw`(-?\d{1,3}(?:\.\d+)?)`
    const patterns = [
        // Trong link địa điểm, !3d!4d là vị trí ghim, còn @ chỉ là tâm khung nhìn nên xét sau
        `!3d${number}!4d${number}`,
        `[?&](?:q|query|destination|ll)=${number}(?:,|%2C)${number}`,
        `@${number},${number}`,
        `^${number}\\s*[,;\\s]\\s*${number}$`,
    ]
    for (const pattern of patterns) {
        const match = text.match(new RegExp(pattern, 'i'))
        if (!match) continue
        const latitude = Number(match[1])
        const longitude = Number(match[2])
        if (Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180) return [latitude, longitude]
    }
    return null
}

export const directionsUrl = (latitude: number, longitude: number) =>
    `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
