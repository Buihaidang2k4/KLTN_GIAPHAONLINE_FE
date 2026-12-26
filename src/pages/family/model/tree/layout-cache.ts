/**
 * Bộ nhớ đệm của Balkan FamilyTree (bản dùng thử tính bố cục trên máy chủ của hãng): địa chỉ máy chủ đã chọn
 * và mỗi bố cục từng tính đều được ghi vào localStorage mà thư viện không bao giờ dọn.
 */

const SERVER_KEY = 'func-url-familytreejs'
const MAX_LAYOUTS = 20

const layoutKeys = () => Object.keys(localStorage).filter((key) => key.startsWith('{"n":'))

/** Dọn khi tích quá nhiều, tránh đầy bộ nhớ làm cây không vẽ được. */
export const pruneLayoutCache = () => {
    const keys = layoutKeys()
    if (keys.length > MAX_LAYOUTS) keys.forEach((key) => localStorage.removeItem(key))
}

/** Quên máy chủ và bố cục đã nhớ, để lần vẽ sau dò lại từ đầu. */
export const resetLayoutCache = () => {
    localStorage.removeItem(SERVER_KEY)
    layoutKeys().forEach((key) => localStorage.removeItem(key))
}
