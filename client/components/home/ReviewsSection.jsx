"use client";
import React, { useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import LoadingViewer from "@/components/ui/LoadingViewer";
import { queryKeys } from "@/lib/query-keys";
import { publicGet } from "@/lib/public-api";

gsap.registerPlugin(ScrollTrigger);

function scrollToReviews() {
  if (typeof window === "undefined") return;
  if (window.location.hash !== "#reviews") return;
  const el = document.getElementById("reviews");
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function ReviewsSection() {
  const container = useRef(null);

  const { data: reviews = [], isPending, isError, error } = useQuery({
    queryKey: queryKeys.testimonials.all,
    queryFn: async () => {
      const data = await publicGet("/api/testimonials");
      return Array.isArray(data) ? data.filter((t) => t.is_published !== false) : [];
    },
  });

  const ensureHashScroll = useCallback(() => {
    // Wait a frame so layout (and nav offset) settle after content mounts.
    requestAnimationFrame(() => {
      scrollToReviews();
    });
  }, []);

  // Re-scroll after load: hash targets can miss if #reviews mounted late.
  useEffect(() => {
    if (isPending) return;
    ensureHashScroll();
  }, [isPending, ensureHashScroll]);

  // Same-page /#reviews clicks (Next Link often won't re-scroll).
  useEffect(() => {
    const onHashChange = () => ensureHashScroll();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [ensureHashScroll]);

  useGSAP(() => {
    if (isPending || reviews.length === 0) return;

    gsap.fromTo(".review-left",
      { opacity: 0, x: -50 },
      {
        opacity: 1, x: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: {
          trigger: ".review-left",
          start: "top 75%",
        }
      }
    );

    gsap.fromTo(".review-card",
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0, duration: 0.6, stagger: 0.2, ease: "power2.out",
        scrollTrigger: {
          trigger: ".reviews-grid",
          start: "top 75%",
        }
      }
    );
  }, { scope: container, dependencies: [isPending, reviews] });

  return (
    <LoadingViewer
      isPending={isPending}
      isError={isError}
      error={error}
      fallback={
        <section
          id="reviews"
          className="scroll-mt-24 py-24 max-w-7xl mx-auto px-4 md:px-12 bg-white flex justify-center"
        >
          <div className="w-full max-w-md">
            <span className="sr-only">Loading reviews...</span>
            <div className="animate-pulse h-48 w-full rounded-md bg-gray-100" />
          </div>
        </section>
      }
      errorFallback={
        <section
          id="reviews"
          className="scroll-mt-24 py-24 max-w-7xl mx-auto px-4 md:px-12 bg-white"
        >
          <p className="text-sm text-red-600" role="alert">
            {error?.message || "Failed to load reviews."}
          </p>
        </section>
      }
    >
      {reviews.length === 0 ? (
        <section
          id="reviews"
          className="scroll-mt-24 py-24 max-w-7xl mx-auto px-4 md:px-12 bg-white overflow-hidden"
        >
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-4">What Our VIPs Say</h2>
          <p className="text-gray-500 max-w-xl">
            Client reviews will appear here once published. Check back soon, or contact us to share your experience.
          </p>
        </section>
      ) : (
        <ReviewsContent reviews={reviews} container={container} />
      )}
    </LoadingViewer>
  );
}

function ReviewsContent({ reviews, container }) {
  const featuredReview = reviews.find((r) => r.is_featured) || reviews[0];
  const featuredId = featuredReview.id || featuredReview._id;
  const otherReviews = reviews.filter((r) => (r.id || r._id) !== featuredId).slice(0, 4);

  return (
    <section id="reviews" ref={container} className="py-24 max-w-7xl mx-auto px-4 md:px-12 bg-white overflow-hidden scroll-mt-24">
      <div className="flex flex-col lg:flex-row gap-16 items-start">
        {/* Left Hero Review */}
        <div className="review-left lg:w-1/3">
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-8">What Our VIPs Say</h2>
          <div className="flex text-[#ea580c] mb-6">
            {[...Array(featuredReview.rating || 5)].map((_, i) => (
              <svg key={i} className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            ))}
          </div>
          <blockquote className="text-2xl font-light text-gray-600 italic mb-8 leading-snug">
            &ldquo;{featuredReview.content}&rdquo;
          </blockquote>
          <div className="flex items-center gap-4">
            {featuredReview.author_image_url ? (
              <img src={featuredReview.author_image_url} alt={featuredReview.author_name || "Reviewer"} className="w-14 h-14 rounded-full object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500">
                {(featuredReview.author_name || "?").split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h4 className="font-bold text-gray-900">{featuredReview.author_name || "Anonymous"}</h4>
              <p className="text-sm text-gray-500">{featuredReview.author_title}</p>
            </div>
          </div>
        </div>

        {/* Right Reviews Grid */}
        <div className="reviews-grid lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            {otherReviews.filter((_, i) => i % 2 === 0).map((review) => (
              <div key={review.id || review._id} className="review-card bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:shadow-lg transition-shadow">
                <p className="text-gray-600 italic mb-6">&ldquo;{review.content}&rdquo;</p>
                <div className="flex items-center gap-2">
                   <div className="flex text-[#ea580c]">
                     {[...Array(review.rating || 5)].map((_, i) => (
                        <svg key={i} className="w-3 h-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                     ))}
                   </div>
                   <p className="text-xs font-bold text-[#ea580c] uppercase tracking-wider">- {review.author_name}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-6 md:mt-12">
            {otherReviews.filter((_, i) => i % 2 !== 0).map((review) => (
              <div key={review.id || review._id} className="review-card bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:shadow-lg transition-shadow">
                <p className="text-gray-600 italic mb-6">&ldquo;{review.content}&rdquo;</p>
                <div className="flex items-center gap-2">
                   <div className="flex text-[#ea580c]">
                     {[...Array(review.rating || 5)].map((_, i) => (
                        <svg key={i} className="w-3 h-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                     ))}
                   </div>
                   <p className="text-xs font-bold text-[#ea580c] uppercase tracking-wider">- {review.author_name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
