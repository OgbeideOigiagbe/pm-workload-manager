import { redirect } from "next/navigation";

type UnlockPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function UnlockPage({ searchParams }: UnlockPageProps) {
  const params = await searchParams;
  const next = params.next ? `?next=${encodeURIComponent(params.next)}` : "";
  redirect(`/signin${next}`);
}
