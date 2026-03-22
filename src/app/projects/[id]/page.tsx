import { ProjectDetailPageClient } from "@/components/projects/ProjectDetailPageClient";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = await params;

  return <ProjectDetailPageClient id={id} />;
}
