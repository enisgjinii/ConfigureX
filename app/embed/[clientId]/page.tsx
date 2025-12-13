import { EmbeddedConfigurator } from "@/components/embed/embedded-configurator";

interface EmbedPageProps {
  params: Promise<{ clientId: string }>;
  searchParams: Promise<{ model?: string }>;
}

export default async function EmbedPage({
  params,
  searchParams,
}: EmbedPageProps) {
  const { clientId } = await params;
  const { model: modelId } = await searchParams;

  return <EmbeddedConfigurator clientId={clientId} modelId={modelId} />;
}
