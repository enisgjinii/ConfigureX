import { redirect } from "next/navigation";

export default function EmbedIndexPage() {
  // Redirect to demo embed if no client specified
  redirect("/embed/default");
}
