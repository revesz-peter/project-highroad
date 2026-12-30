// Browsers hide crypto.randomUUID on plain http outside localhost. Neon's auth
// client calls it on import, which crashed the whole app on a phone over Wi-Fi.
// Import this before the client.
if (typeof crypto !== "undefined" && !crypto.randomUUID) {
  crypto.randomUUID = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    const part = (from: number, to: number) => hex.slice(from, to).join("")
    return `${part(0, 4)}-${part(4, 6)}-${part(6, 8)}-${part(8, 10)}-${part(10, 16)}` as const
  }
}

export {}
