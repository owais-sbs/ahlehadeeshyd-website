import { useRef, useState } from 'react'
import { Loader2, Plus, Upload, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { uploadProjectPhoto } from '@/lib/projects-api'

const ACCEPT = 'image/jpeg,image/png,image/webp'
const MAX_MB = 15 // before resizing; resized photos are much smaller

function usePhotoUpload(projectId: string) {
  const { toast } = useToast()
  const [uploading, setUploading] = useState(0)

  async function upload(files: File[]): Promise<string[]> {
    const ok = files.filter((f) => {
      if (f.size > MAX_MB * 1024 * 1024) {
        toast({ title: `${f.name} is too large`, description: `Photos must be under ${MAX_MB} MB.`, variant: 'destructive' })
        return false
      }
      return true
    })
    setUploading((n) => n + ok.length)
    const urls: string[] = []
    for (const file of ok) {
      try {
        urls.push(await uploadProjectPhoto(projectId, file))
      } catch (err) {
        toast({
          title: `Could not upload ${file.name}`,
          description: err instanceof Error ? err.message : undefined,
          variant: 'destructive',
        })
      } finally {
        setUploading((n) => n - 1)
      }
    }
    return urls
  }

  return { upload, uploading }
}

/** One cover photo with a drop zone, as on the New Project screen. */
export function CoverPhotoInput({
  projectId,
  value,
  onChange,
}: {
  projectId: string
  value: string | null
  onChange: (url: string | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const { upload, uploading } = usePhotoUpload(projectId)

  async function pick(files: FileList | null) {
    if (!files?.length) return
    const [url] = await upload([files[0]])
    if (url) onChange(url)
  }

  if (value) {
    return (
      <div className='relative'>
        <img src={value} alt='Cover photo' className='w-full h-48 object-cover rounded-xl border' />
        <div className='absolute top-2 right-2 flex gap-2'>
          <button
            type='button'
            onClick={() => input.current?.click()}
            className='bg-white/95 hover:bg-white text-sm font-medium px-3 py-1.5 rounded-full shadow'
          >
            Change
          </button>
          <button
            type='button'
            onClick={() => onChange(null)}
            aria-label='Remove cover photo'
            className='bg-white/95 hover:bg-white p-1.5 rounded-full shadow'
          >
            <X className='h-4 w-4' />
          </button>
        </div>
        <input ref={input} type='file' accept={ACCEPT} className='hidden' onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
      </div>
    )
  }

  return (
    <label
      className='border-2 border-dashed border-[#A7C4BB] rounded-xl bg-[#F4F9F6] p-6 flex flex-col items-center gap-1.5 text-center cursor-pointer hover:bg-green-50'
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        pick(e.dataTransfer.files)
      }}
    >
      {uploading ? (
        <Loader2 className='h-7 w-7 animate-spin text-primary' />
      ) : (
        <Upload className='h-7 w-7 text-primary' />
      )}
      <span className='text-sm font-semibold text-green-900'>
        {uploading ? 'Uploading…' : 'Click to upload or drag a photo here'}
      </span>
      <span className='text-xs text-muted-foreground'>JPG, PNG or WebP</span>
      <input type='file' accept={ACCEPT} className='hidden' onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
    </label>
  )
}

/** Several photos for an update, shown as thumbnails with an "Add photos" tile. */
export function PhotosInput({
  projectId,
  value,
  onChange,
  max = 12,
}: {
  projectId: string
  value: string[]
  onChange: (urls: string[]) => void
  max?: number
}) {
  const { upload, uploading } = usePhotoUpload(projectId)
  const room = max - value.length

  async function pick(files: FileList | null) {
    if (!files?.length) return
    const urls = await upload(Array.from(files).slice(0, room))
    if (urls.length) onChange([...value, ...urls])
  }

  return (
    <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
      {value.map((url, i) => (
        <div key={url} className='relative aspect-[4/3]'>
          <img src={url} alt={`Photo ${i + 1}`} className='w-full h-full object-cover rounded-lg border' />
          <button
            type='button'
            onClick={() => onChange(value.filter((u) => u !== url))}
            aria-label={`Remove photo ${i + 1}`}
            className='absolute top-1.5 right-1.5 bg-white/95 hover:bg-white p-1 rounded-full shadow'
          >
            <X className='h-4 w-4' />
          </button>
        </div>
      ))}
      {Array.from({ length: uploading }).map((_, i) => (
        <div key={`up-${i}`} className='aspect-[4/3] rounded-lg bg-green-50 flex items-center justify-center'>
          <Loader2 className='h-6 w-6 animate-spin text-primary' />
        </div>
      ))}
      {room > 0 && (
        <label className='aspect-[4/3] rounded-lg border-2 border-dashed border-[#A7C4BB] bg-[#F4F9F6] hover:bg-green-50 flex flex-col items-center justify-center gap-1 text-green-900 text-sm font-semibold cursor-pointer'>
          <Plus className='h-5 w-5' />
          Add photos
          <input
            type='file'
            accept={ACCEPT}
            multiple
            className='hidden'
            onChange={(e) => {
              pick(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
      )}
    </div>
  )
}
