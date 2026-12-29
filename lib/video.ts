export type VideoMeta = { width: number; height: number; duration: number }

export function createVideo(src: string, muted = true) {
  const video = document.createElement('video')
  video.src = src
  video.muted = muted
  video.playsInline = true
  video.preload = 'auto'
  return video
}

export function waitForMetadata(video: HTMLVideoElement): Promise<VideoMeta> {
  return new Promise((resolve, reject) => {
    const done = () => {
      if (!video.videoWidth || !video.videoHeight) {
        reject(new Error('This video has no picture track your browser can read.'))
        return
      }
      resolve({ width: video.videoWidth, height: video.videoHeight, duration: video.duration })
    }
    if (video.readyState >= 1) return done()
    video.addEventListener('loadedmetadata', done, { once: true })
    video.addEventListener(
      'error',
      () => reject(new Error('Your browser cannot play this video format. Try MP4 (H.264) or WebM.')),
      { once: true },
    )
  })
}

export function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  return new Promise((resolve) => {
    const target = Math.max(0, Math.min(time, (video.duration || time) - 0.001))
    if (Math.abs(video.currentTime - target) < 0.0005 && video.readyState >= 2) return resolve()
    const timer = setTimeout(resolve, 3000)
    video.addEventListener(
      'seeked',
      () => {
        clearTimeout(timer)
        resolve()
      },
      { once: true },
    )
    video.currentTime = target
  })
}

export function pickRecorderMimeType() {
  if (typeof MediaRecorder === 'undefined') return null
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
  ]
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? null
}

export function canRecordCanvas() {
  return (
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    'captureStream' in HTMLCanvasElement.prototype &&
    pickRecorderMimeType() !== null
  )
}
