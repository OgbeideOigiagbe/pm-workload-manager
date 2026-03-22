import { WinDetailPageClient } from "@/components/wins/WinDetailPageClient";

type WinDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function WinDetailPage({ params }: WinDetailPageProps) {
  const { id } = await params;

  return <WinDetailPageClient id={id} />;
}
