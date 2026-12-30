import { useSwipe } from "./use-swipe"
import Image from "next/image"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { eightPhotos, liftPhotos, posePhotos, photoFile } from "./photos"
import credits from "./credits.json"
import { type Lift, type PoseId } from "./plans"

export function Demo({
  guide,
  name,
}: {
  guide: { lift: Lift } | { pose: PoseId } | { drill: "eight" }
  name: string
}) {
  const frames =
    "drill" in guide
      ? eightPhotos
      : "lift" in guide
        ? liftPhotos[guide.lift]
        : posePhotos[guide.pose]
  const [index, setIndex] = useState(0)
  const [file, cue] = frames[index]
  const credit = credits[file as keyof typeof credits]
  const next = (step: number) =>
    setIndex((i) => (i + step + frames.length) % frames.length)
  const swipe = useSwipe(next, { enabled: frames.length > 1 })
  return (
    <figure className="demo">
      <div className="photo" {...swipe}>
        <Image
          key={file}
          fill
          unoptimized
          src={"/guides/" + photoFile(file)}
          alt={name + " · " + cue}
        />
        {frames.length > 1 && (
          <>
            <button aria-label="Previous photo" onClick={() => next(-1)}>
              <ChevronLeft size={18} />
            </button>
            <button aria-label="Next photo" onClick={() => next(1)}>
              <ChevronRight size={18} />
            </button>
          </>
        )}
      </div>
      <figcaption aria-live="polite">
        <span>
          {frames.length > 1 && index + 1 + " / " + frames.length + " · "}
          {cue}
        </span>
        <small>
          {credit ? credit[0] + " · " + credit[1] : "Free Exercise DB"}
        </small>
      </figcaption>
    </figure>
  )
}
