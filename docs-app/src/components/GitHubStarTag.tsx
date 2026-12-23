import { useEffect, useState } from 'react';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { StarIcon } from './Icons';

const REPO_SLUG = 'sujithkumarchinthaginjala/silica-ui';
const CACHE_KEY = `github-stars:${REPO_SLUG}`;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedStars {
  count: number;
  fetchedAt: number;
}

function readCachedStars(): number | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedStars>;
    if (
      typeof parsed.count !== 'number' ||
      !Number.isFinite(parsed.count) ||
      parsed.count < 0 ||
      typeof parsed.fetchedAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed.count;
  } catch {
    return null;
  }
}

function writeCachedStars(count: number) {
  try {
    const payload: CachedStars = { count, fetchedAt: Date.now() };
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function formatStarCount(count: number): string {
  if (count >= 1000) {
    const compact = count / 1000;
    return `${compact >= 10 ? Math.round(compact) : compact.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return count.toLocaleString('en-US');
}

export function useGitHubStars(): number | null {
  const [stars, setStars] = useState<number | null>(() => readCachedStars());

  useEffect(() => {
    const cached = readCachedStars();
    if (cached !== null) {
      setStars(cached);
      return;
    }

    const controller = new AbortController();
    fetch(`https://api.github.com/repos/${REPO_SLUG}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stargazers_count?: unknown } | null) => {
        const count = data?.stargazers_count;
        if (typeof count === 'number' && Number.isFinite(count) && count >= 0) {
          writeCachedStars(count);
          setStars(count);
        }
      })
      .catch(() => {
        // Keep graceful fallback without count when offline or rate-limited.
      });

    return () => controller.abort();
  }, []);

  return stars;
}

  export function GitHubStarTag() {
    const stars = useGitHubStars();
    const countText = stars !== null ? formatStarCount(stars) : null;

    return (
      <a
        href={PACKAGE_INFO.repositoryUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="caustic-pill-link gh-star-pill"
        aria-label={countText !== null ? `Star silica-ui (${countText})` : 'Star silica-ui'}
        title="Star silica-ui"
      >
            <StarIcon className="gh-star-pill__star" />
            {countText !== null && (
        <span className="gh-star-pill__count" data-testid="github-star-count">
          {countText}
        </span>
      )}
      </a>
    );
  }
