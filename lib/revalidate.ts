import { revalidatePath, revalidateTag } from "next/cache";

export function revalidatePublicVehicle(slug?: string) {
  revalidatePath("/");
  revalidatePath("/xe");
  if (slug) revalidatePath(`/xe/${slug}`);
}

export function revalidatePublicPost(slug?: string) {
  revalidatePath("/tin-tuc");
  if (slug) revalidatePath(`/tin-tuc/${slug}`);
}

export function revalidatePublicSettings() {
  revalidateTag("settings");
  revalidatePath("/", "layout");
}

export function revalidatePublicHome() {
  revalidatePath("/");
}
