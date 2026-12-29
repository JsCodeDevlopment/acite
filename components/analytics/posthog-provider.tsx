'use client';
import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import posthog from 'posthog-js';

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || 'https://us.i.posthog.com';
let active = false;
let initialized = false;
let previous: string | undefined;

function accepted() {
  try {
    return window.localStorage.getItem('algoria-cookie-consent') === 'accepted';
  } catch {
    return false;
  }
}
function PageViews() {
  const pathname = usePathname();
  const params = useSearchParams();
  useEffect(() => {
    if (!key || !pathname) return;
    function sync() {
      if (!accepted()) {
        if (active) posthog.opt_out_capturing();
        active = false;
        previous = undefined;
        return;
      }
      if (!initialized) {
        posthog.init(key!, {
          api_host: host,
          persistence: 'localStorage',
          autocapture: true,
          capture_pageview: false,
          capture_performance: true,
          disable_surveys: true,
          disable_session_recording: true,
          opt_out_capturing_by_default: true,
        });
        initialized = true;
      }
      if (!active) {
        if (posthog.has_opted_out_capturing()) posthog.opt_in_capturing();
        active = true;
      }
      const url = window.origin + pathname + (params.size ? '?' + params.toString() : '');
      if (previous !== url) {
        posthog.capture('$pageview', { $current_url: url });
        previous = url;
      }
    }
    sync();
    window.addEventListener('algoria-cookie-consent-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('algoria-cookie-consent-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, [pathname, params]);
  return null;
}
export function AlgoriaPostHogProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {key && (
        <Suspense fallback={null}>
          <PageViews />
        </Suspense>
      )}
      {children}
    </>
  );
}
export function analyticsCapture(event: string, props?: Record<string, unknown>) {
  if (!active || !accepted()) return;
  try {
    posthog.capture(event, props);
  } catch {}
}
