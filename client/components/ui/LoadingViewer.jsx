import React from "react";
import Skeleton from "@/components/ui/Skeleton";

export default function LoadingViewer({
  isPending = false,
  isError = false,
  error = null,
  children,
  skeleton = null,
  fallback = null,
  errorFallback = null,
  skeletonClassName = "h-48 w-full",
  className = "",
}) {
  if (isPending) {
    if (fallback) return fallback;
    if (skeleton) return skeleton;
    return (
      <div className={className} role="status" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading...</span>
        <Skeleton className={skeletonClassName} />
      </div>
    );
  }

  if (isError) {
    if (errorFallback) return errorFallback;
    const message =
      error?.message ||
      (typeof error === "string" ? error : null) ||
      "Something went wrong.";
    return (
      <div className={`text-sm text-red-600 ${className}`.trim()} role="alert">
        {message}
      </div>
    );
  }

  return children;
}
