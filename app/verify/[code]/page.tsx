import { Suspense } from "react";
import { VerifyResult } from "@/components/verify/verify-result";
import { Skeleton } from "@/components/ui/skeleton";

async function VerifyCodeContent({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <VerifyResult code={code} />;
}

export default function VerifyCodePage({
  params,
}: PageProps<"/verify/[code]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl w-full px-4 py-10 space-y-6">
          <Skeleton className="h-9 w-44" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <VerifyCodeContent params={params} />
    </Suspense>
  );
}
