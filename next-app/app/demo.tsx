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
  return (
    <figure className="demo">
      <div className="photo">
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
          {credit ? (
            <>
              <a href={credit[3]!} target="_blank" rel="noreferrer">
                {credit[0]}
              </a>{" "}
              ·{" "}
              {credit[2] ? (
                <a href={credit[2]} target="_blank" rel="noreferrer">
                  {credit[1]}
                </a>
              ) : (
                credit[1]
              )}
            </>
          ) : (
            <a
              href="https://github.com/yuhonas/free-exercise-db#license--attribution"
              target="_blank"
              rel="noreferrer"
            >
              Free Exercise DB
            </a>
          )}
        </small>
      </figcaption>
    </figure>
  )
}
