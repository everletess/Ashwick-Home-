"use client";

// The "See it in your space" request (lib/room-preview.ts). Room photos are shrunk in the browser before sending, so
// a few phone photos fit the form's 4 MB limit; the studio replies with the piece pictured in the customer's room.
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { FormError, Honeypot, ThankYou, useFormSend } from "@/components/forms";
import { track } from "@/lib/pixel";
import { ROOM_PREVIEW } from "@/lib/room-preview";

const R = ROOM_PREVIEW;

/** Longest side 1600px, JPEG at 0.82: a 4 MB phone photo comes out around 300–500 KB. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // HEIC on some browsers: send as is and let the size check speak
  }
}

export function RoomPreviewForm({ pieces }: { pieces: { id: string; name: string }[] }) {
  const pre = useSearchParams().get("piece");
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [swatches, setSwatches] = useState(true);
  const { sent, sending, error, onSubmit } = useFormSend(
    "room-preview",
    () => {
      if (photos.length) return true;
      setPhotoError("Please add at least one photo of your room.");
      return false;
    },
    (data) => track("Lead", { content_name: R.name }, String(data.get("email") ?? "")),
  );
  if (sent) {
    return <ThankYou>Thank you. We have your room. We&apos;ll send you a picture of your piece in it {R.reply}{swatches ? ", and your swatches will follow in the mail" : ""}.</ThankYou>;
  }
  const choose = async (list: FileList | null) => {
    setPhotoError("");
    const files = [...(list ?? [])].slice(0, R.maxPhotos);
    setPhotos(await Promise.all(files.map(shrink)));
  };
  // The shrunk photos replace the raw input, which carries no name and so is never sent.
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    const form = e.currentTarget;
    form.querySelectorAll("input[data-room-photo]").forEach((n) => n.remove());
    photos.forEach((f) => {
      const input = document.createElement("input");
      input.type = "file";
      input.name = "roomPhotos";
      input.hidden = true;
      input.dataset.roomPhoto = "";
      const dt = new DataTransfer();
      dt.items.add(f);
      input.files = dt.files;
      form.appendChild(input);
    });
    return onSubmit(e);
  };
  return (
    <form className="tform" onSubmit={send}>
      <Honeypot />
      <label><span className="eyebrow">Name *</span><input name="name" autoComplete="name" required /></label>
      <label><span className="eyebrow">Email *</span><input name="email" type="email" autoComplete="email" required /></label>
      <label>
        <span className="eyebrow">The piece *</span>
        <select name="piece" defaultValue={pieces.find((p) => p.id === pre)?.name ?? ""} required>
          <option value="" disabled>Select</option>
          {pieces.map((p) => <option key={p.id}>{p.name}</option>)}
          <option>Not sure yet: suggest one</option>
        </select>
      </label>
      <label><span className="eyebrow">Fabric and color</span><input name="fabric" placeholder="e.g. Irish Linen in Oat, or help me choose" /></label>
      <label className="full file">
        <span className="eyebrow">Photos of your room * (up to {R.maxPhotos})</span>
        <input type="file" accept="image/*" multiple onChange={(e) => choose(e.target.files)} />
        <span className="body small">Stand back so we can see the whole wall where the piece will go, in daylight if you can.</span>
      </label>
      {photoError && <FormError message={photoError} />}
      <label><span className="eyebrow">Width of that wall or space</span><input name="space" placeholder="Roughly, e.g. 11 feet" /></label>
      <label className="full"><span className="eyebrow">Anything else we should know</span><textarea name="notes" rows={3} placeholder="Where exactly it goes, what's staying in the room, what you love about the space."></textarea></label>
      <div className="full mat-pick">
        <input type="hidden" name="swatches" value={swatches ? "Yes, send swatches of the fabric" : ""} />
        <div className="opt-c">
          <button type="button" className={"pill" + (swatches ? " on" : "")} aria-pressed={swatches} onClick={() => setSwatches((v) => !v)}>Also send me free swatches of the fabric</button>
        </div>
      </div>
      {swatches && <label className="full"><span className="eyebrow">Mailing address for swatches</span><input name="address" autoComplete="street-address" placeholder="Street, city, state, ZIP" /></label>}
      <FormError message={error} />
      <button className="btn full" type="submit" disabled={sending}>{sending ? "Sending…" : "See it in my space"}</button>
      <p className="fine">Free, with no obligation to buy.</p>
    </form>
  );
}
