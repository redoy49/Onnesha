import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCachedArticleSummaries } from "@/lib/db/articles-store";
import { HomeFeedClient } from "@/components/home-feed-client";
import { HomeFeedSkeleton } from "@/components/home-feed-skeleton";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export const revalidate = 60;

async function FeedLoader() {
  const articles = await getCachedArticleSummaries();
  return <HomeFeedClient initialArticles={articles} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFeedSkeleton />}>
      <FeedLoader />
    </Suspense>
  );
}
