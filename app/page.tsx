import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCachedArticleSummaries } from "@/lib/db/articles-store";
import { HomeFeedClient } from "@/components/home-feed-client";
import { HomeFeedSkeleton } from "@/components/home-feed-skeleton";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
};

export const revalidate = 60;

async function FeedLoader() {
  const allArticles = await getCachedArticleSummaries();
  const publicArticles = allArticles.filter((a) => a.status !== "draft");
  return <HomeFeedClient initialArticles={publicArticles} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFeedSkeleton />}>
      <FeedLoader />
    </Suspense>
  );
}
