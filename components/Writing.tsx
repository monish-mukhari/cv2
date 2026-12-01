"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import snapshot from "@/lib/stories.json";
import SectionIndex from "./SectionIndex";
import ViewAllButton from "./ViewAllButton";

const blogOrigin = "https://blog-two-theta-w7p9gofxfw.vercel.app";
const feedUrl =
  "https://backend.manishmukherjee91.workers.dev/api/v1/community/profile/a349c2f8-25d8-4c16-b0aa-01f5b2b2b07c/stories";

type Story = {
  slug: string;
  title: string;
  publishedAt: string;
  tags: string[];
  excerpt?: string | null;
  coverImageUrl?: string | null;
};
const storyUrl = (story: Story) =>
  `${blogOrigin}/story/${encodeURIComponent(story.slug)}`;

function isStory(value: unknown): value is Story {
  if (!value || typeof value !== "object") return false;
  const story = value as Partial<Story>;
  return (
    typeof story.slug === "string" &&
    story.slug.length > 0 &&
    typeof story.title === "string" &&
    typeof story.publishedAt === "string" &&
    Number.isFinite(Date.parse(story.publishedAt)) &&
    Array.isArray(story.tags) &&
    story.tags.every((tag) => typeof tag === "string") &&
    (story.excerpt == null || typeof story.excerpt === "string") &&
    (story.coverImageUrl == null ||
      (typeof story.coverImageUrl === "string" &&
        story.coverImageUrl.startsWith("https://")))
  );
}

export function useWriting(enabled: boolean) {
  const [stories, setStories] = useState<Story[]>(snapshot.stories);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch(feedUrl, {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(12000),
          ]),
        });
        if (!response.ok) return;
        const feed: { stories?: unknown } | null = await response.json();
        if (!Array.isArray(feed?.stories) || controller.signal.aborted) return;
        const posts = feed.stories.filter(isStory);
        const unique = [
          ...new Map(posts.map((story) => [story.slug, story])).values(),
        ];
        unique.sort(
          (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
        );
        if (unique.length) setStories(unique);
      } catch {
        // Keep the bundled posts available if the feed can't be reached.
      }
    }
    void refresh();
    return () => controller.abort();
  }, [enabled]);
  return stories;
}

function StoryCard({ story }: { story: Story }) {
  const [failedCover, setFailedCover] = useState<string>();
  return (
    <a
      className="rail-card"
      href={storyUrl(story)}
      target="_blank"
      rel="noreferrer"
    >
      {story.coverImageUrl && story.coverImageUrl !== failedCover && (
        <img
          src={story.coverImageUrl}
          alt=""
          loading="lazy"
          onError={() => setFailedCover(story.coverImageUrl ?? undefined)}
        />
      )}
      <h3>{story.title}</h3>
      {story.excerpt && <p>{story.excerpt}</p>}
      <span>
        Read article <ArrowUpRight aria-hidden="true" />
      </span>
    </a>
  );
}

export function WritingRails({ stories }: { stories: Story[] }) {
  const featured = stories.slice(0, 6);
  const midpoint = Math.ceil(featured.length / 2);
  const rails = [
    {
      className: "blog-rail-primary",
      title: "Latest writing",
      posts: featured.slice(0, midpoint),
    },
    {
      className: "blog-rail-secondary",
      title: "More from the blog",
      posts: featured.slice(midpoint),
    },
  ];
  return (
    <>
      <SectionIndex />
      {rails.map(
        ({ className, title, posts }) =>
          posts.length > 0 && (
            <aside key={className} className={className} aria-label={title}>
              <p className="rail-label">{title}</p>
              {posts.map((story) => (
                <StoryCard key={story.slug} story={story} />
              ))}
            </aside>
          ),
      )}
    </>
  );
}

export default function Writing({ stories }: { stories: Story[] }) {
  return (
    <section id="writing">
      <div className="section-title">
        <h2>Blogs</h2>
      </div>
      {stories.slice(0, 3).map((story) => (
        <a
          className="story-row"
          key={story.slug}
          href={storyUrl(story)}
          target="_blank"
          rel="noreferrer"
        >
          <strong>{story.title}</strong>
          <div>
            <CalendarDays aria-hidden="true" />
            <span>{new Date(story.publishedAt).getUTCFullYear()}</span>
            {story.tags.map((tag) => (
              <span className="story-tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <ArrowUpRight aria-hidden="true" />
        </a>
      ))}
      <ViewAllButton
        href={`${blogOrigin}/blogs`}
        target="_blank"
        rel="noreferrer"
      />
    </section>
  );
}
