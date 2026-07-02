import { analyticsEvents, type AnalyticsEventId } from '../data/analyticsEvents';

type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;
  }
}

const allowedPropertiesByEvent = new Map(analyticsEvents.map((event) => [event.id, new Set(event.allowedProperties)]));
const forbiddenPropertyPattern = /^(amount|montant|email|name|nom|phone|telephone|wallet|adresse)$/i;

function cleanProperties(eventName: AnalyticsEventId, properties: AnalyticsProperties = {}) {
  const allowed = allowedPropertiesByEvent.get(eventName) ?? new Set<string>();
  return Object.fromEntries(
    Object.entries(properties)
      .filter(([key, value]) => allowed.has(key) && !forbiddenPropertyPattern.test(key) && ['string', 'number', 'boolean'].includes(typeof value))
      .map(([key, value]) => [key, typeof value === 'string' ? value.slice(0, 120) : value as number | boolean]),
  );
}

export function trackEvent(eventName: AnalyticsEventId, properties: AnalyticsProperties = {}) {
  if (typeof window === 'undefined') return;
  if (!allowedPropertiesByEvent.has(eventName)) return;

  const props = cleanProperties(eventName, properties);

  if (typeof window.plausible === 'function') {
    window.plausible(eventName, Object.keys(props).length > 0 ? { props } : undefined);
    return;
  }

  if (import.meta.env.DEV) {
    console.debug('[analytics noop]', eventName, props);
  }
}
