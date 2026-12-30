import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { Skeleton } from "@/components/ui/skeleton";

function BookingSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <Skeleton className="h-10 w-72" />
      <div className="grid grid-cols-4 gap-3">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Skeleton className="lg:col-span-8 h-96" />
        <Skeleton className="lg:col-span-4 h-72" />
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<BookingSkeleton />}>
      <BookingWizard />
    </Suspense>
  );
}
