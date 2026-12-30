import { useEffect } from "react"

const soundKey = "highroad.sound"
let audio: AudioContext | undefined

export function soundOn() {
  try {
    return localStorage.getItem(soundKey) !== "off"
  } catch {
    return true
  }
}
export function setSound(on: boolean) {
  try {
    localStorage.setItem(soundKey, on ? "on" : "off")
  } catch {}
}

// Phones only allow sound that a tap has unlocked. Call this from a tap.
export function armChime() {
  if (!soundOn()) return
  try {
    audio ??= new AudioContext()
    if (audio.state !== "running") void audio.resume().catch(() => {})
  } catch {}
}

// Two soft bell notes and a short buzz.
export function restOver() {
  if (!soundOn()) return
  navigator.vibrate?.([180, 90, 180])
  if (audio?.state !== "running") return
  for (const [i, pitch] of [587.33, 880].entries()) {
    const at = audio.currentTime + i * 0.24
    for (const [ratio, volume] of [
      [1, 0.24],
      [2.76, 0.05],
    ]) {
      const tone = audio.createOscillator()
      const gain = audio.createGain()
      tone.frequency.value = pitch * ratio
      gain.gain.setValueAtTime(0.0001, at)
      gain.gain.exponentialRampToValueAtTime(volume, at + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.5)
      tone.connect(gain).connect(audio.destination)
      tone.start(at)
      tone.stop(at + 1.6)
    }
  }
}

// Keeps the screen on while mounted. The browser drops the lock whenever the
// page is hidden, so ask again on return. Needs https.
export function useWakeLock() {
  useEffect(() => {
    let active = true
    let lock: WakeLockSentinel | undefined
    async function acquire() {
      if (document.visibilityState !== "visible" || !navigator.wakeLock) return
      try {
        const next = await navigator.wakeLock.request("screen")
        if (active) lock = next
        else void next.release()
      } catch {
        // Low battery or no permission. The workout still works.
      }
    }
    void acquire()
    document.addEventListener("visibilitychange", acquire)
    return () => {
      active = false
      document.removeEventListener("visibilitychange", acquire)
      void lock?.release()
    }
  }, [])
}
