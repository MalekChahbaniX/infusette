import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title?: string
}

/** Première image en grand, les suivantes en grille de deux. */
const ImageGallery = ({ images, title = "" }: ImageGalleryProps) => {
  return (
    <div className="grid grid-cols-2 gap-3 small:gap-4">
      {images.map((image, index) => (
        <div
          key={image.id}
          id={image.id}
          className={clx(
            "relative aspect-square w-full overflow-hidden rounded-2xl bg-beige",
            index === 0 && "col-span-2"
          )}
        >
          {!!image.url && (
            <Image
              src={image.url}
              priority={index === 0}
              className="object-cover"
              alt={title ? `${title} — ${index + 1}` : ""}
              fill
              quality={75}
              sizes={
                index === 0
                  ? "(max-width: 1024px) 100vw, 50vw"
                  : "(max-width: 1024px) 50vw, 25vw"
              }
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default ImageGallery
