import { Skeleton } from "@/components/ui/skeleton";

export default function SessionLoading() {
  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      <Skeleton className="h-10 w-72" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Skeleton className="lg:col-span-5 h-[620px]" />
        <Skeleton className="lg:col-span-7 h-[620px]" />
      </div>
    </div>
  );
}
