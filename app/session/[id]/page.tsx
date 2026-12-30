import { Suspense } from "react";
import { SessionRoom } from "@/components/session/session-room";
import SessionLoading from "./loading";

async function SessionContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SessionRoom sessionId={id} />;
}

export default function SessionPage({
  params,
}: PageProps<"/session/[id]">) {
  return (
    <Suspense fallback={<SessionLoading />}>
      <SessionContent params={params} />
    </Suspense>
  );
}
