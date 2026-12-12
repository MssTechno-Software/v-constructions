import { useEffect, useMemo, useState } from 'react'
import { FileVideo } from 'lucide-react'
import { fileExtension } from '../../utils/format'

/**
 * Plays the local video file in the browser (object URL). Nothing is fetched from the
 * server: the backend does not serve uploaded videos.
 */
export function VideoPreview({ file, className = '' }) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  const [unplayable, setUnplayable] = useState(false)
  useEffect(() => () => url && URL.revokeObjectURL(url), [url])
  useEffect(() => setUnplayable(false), [url])

  if (!url) return null
  return (
    <div className={`overflow-hidden rounded-xl bg-[#0c1030] ring-1 ring-ink/10 ${className}`}>
      {unplayable ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,#232c63,#0c1030)] px-6 text-center text-white/75">
          <FileVideo size={30} strokeWidth={1.5} aria-hidden="true" />
          <p className="text-sm">Preview isn’t available for .{fileExtension(file.name)} files in this browser.</p>
          <p className="text-xs text-white/50">The file can still be uploaded and processed.</p>
        </div>
      ) : (
        <video src={url} controls preload="metadata" className="block aspect-video w-full bg-black" onError={() => setUnplayable(true)}>
          Your browser does not support video playback.
        </video>
      )}
    </div>
  )
}
