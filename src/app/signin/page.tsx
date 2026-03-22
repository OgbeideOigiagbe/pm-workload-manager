import { UnlockPageClient } from "@/components/auth/UnlockPageClient";
import { sanitizeNextPath } from "@/lib/auth/constants";

type SignInPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;

  return <UnlockPageClient nextPath={sanitizeNextPath(params.next)} />;
}
