import React from "react";

export default function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-100 ${className}`}
      aria-hidden="true"
    />
  );
}
