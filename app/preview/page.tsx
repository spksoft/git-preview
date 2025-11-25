import { notFound } from "next/navigation";
import { decompressUrl } from "@/lib/url-compress";

interface PreviewPageProps {
  searchParams: Promise<{ url?: string; v?: string }>;
}

export default async function PreviewPage({ searchParams }: PreviewPageProps) {
  const { url, v } = await searchParams;

  if (!url) {
    notFound();
  }

  // Determine the actual URL based on version
  // v=2: compressed URL, no v param: legacy (plain URL-encoded)
  let targetUrl: string;
  if (v === "2") {
    try {
      targetUrl = decompressUrl(url);
    } catch {
      return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600">Invalid URL</h1>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              The compressed URL could not be decoded.
            </p>
            <a
              href="/"
              className="mt-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
            >
              ← Back to home
            </a>
          </div>
        </div>
      );
    }
  } else {
    // Legacy: url is already the plain URL (URL-decoded by Next.js)
    targetUrl = url;
  }

  let html: string;
  try {
    const response = await fetch(targetUrl, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    html = await response.text();
  } catch (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Error</h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Failed to fetch the URL: {error instanceof Error ? error.message : "Unknown error"}
          </p>
          <a
            href="/"
            className="mt-4 inline-block text-blue-600 hover:underline dark:text-blue-400"
          >
            ← Back to home
          </a>
        </div>
      </div>
    );
  }

  return (
    <iframe
      srcDoc={html}
      className="h-screen w-full border-0"
      sandbox="allow-scripts allow-same-origin"
      title="Preview"
    />
  );
}
