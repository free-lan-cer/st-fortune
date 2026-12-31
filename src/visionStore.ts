import { blankBoard, type Board } from './vision'

// Each year is an atomic snapshot. Reject stale writes if another tab edited this year.
function transact(year: number, next?: Board): Promise<Board> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('my-star-vision', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('boards', { keyPath: 'year' })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('boards', next ? 'readwrite' : 'readonly')
      const store = tx.objectStore('boards')
      const read = store.get(year)
      let board: Board
      tx.oncomplete = () => {
        db.close()
        resolve(board)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error ?? new Error('conflict'))
      }
      read.onsuccess = () => {
        board = read.result ?? blankBoard(year)
        if (
          !Array.isArray(board.goals) ||
          board.year !== year ||
          !Number.isInteger(board.revision) ||
          (next && next.revision !== board.revision)
        ) {
          tx.abort()
          return
        }
        if (next) {
          board = { ...next, revision: board.revision + 1 }
          store.put(board)
        }
      }
    }
  })
}
export const loadBoard = (year: number) => transact(year)
export const storeBoard = (board: Board) => transact(board.year, board)

// Resize on device. Re-encoding avoids embedding the original image's EXIF or location.
export async function reducePhoto(file: File) {
  if (!/^image\/(jpeg|png|webp|avif)$/i.test(file.type))
    throw Error('JPG, PNG, WebP 또는 AVIF 사진을 선택해 주세요.')
  if (file.size > 20 * 1024 * 1024) throw Error('20MB 이하의 사진을 골라 주세요.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 1280 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error()
    ctx.fillStyle = '#142039'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const photo = canvas.toDataURL('image/jpeg', 0.84)
    if (!photo.startsWith('data:image/jpeg')) throw Error()
    return photo
  } catch {
    throw Error('사진을 읽지 못했어요. 다른 사진을 골라 주세요.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
