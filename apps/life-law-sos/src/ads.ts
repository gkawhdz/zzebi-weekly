import { TossAds } from '@apps-in-toss/web-framework';

// 테스트 빌드(VITE_AD_TEST=1)에서는 토스가 주는 테스트 광고 ID를 써요.
// 운영 광고 ID로 테스트하면 제재받을 수 있어서 꼭 나눠요.
const TEST = import.meta.env.VITE_AD_TEST === '1';

/** 하단 배너광고 생활법sos (콘솔 광고 그룹 ID 발급 후 채워요) */
const LIVE_BANNER_ID = import.meta.env.VITE_BANNER_ID ?? '';
export const BANNER_AD_ID = TEST || !LIVE_BANNER_ID ? 'ait-ad-test-banner-id' : LIVE_BANNER_ID;

let initState: 'none' | 'pending' | 'done' | 'fail' = 'none';
const waiters: (() => void)[] = [];

export function bannerSupported() {
  try {
    return TossAds.initialize.isSupported() && TossAds.attachBanner.isSupported();
  } catch {
    return false;
  }
}

function initAds(cb: () => void) {
  if (initState === 'done') return cb();
  if (initState === 'fail') return;
  waiters.push(cb);
  if (initState === 'pending') return;
  initState = 'pending';
  try {
    TossAds.initialize({
      callbacks: {
        onInitialized: () => {
          initState = 'done';
          waiters.splice(0).forEach((f) => f());
        },
        onInitializationFailed: () => {
          initState = 'fail';
          waiters.length = 0;
        },
      },
    });
  } catch {
    initState = 'fail';
  }
}

/** 자리에 배너를 붙여요. 돌려준 함수를 부르면 떼어내요. */
export function attachBanner(el: HTMLElement, onFail: () => void): () => void {
  if (!bannerSupported()) {
    onFail();
    return () => {};
  }
  let destroy: (() => void) | null = null;
  let cancelled = false;
  initAds(() => {
    if (cancelled) return;
    try {
      const r = TossAds.attachBanner(BANNER_AD_ID, el, {
        theme: 'light',
        variant: 'card',
        callbacks: {
          onNoFill: () => onFail(),
          onAdFailedToRender: () => onFail(),
        },
      });
      destroy = r?.destroy ?? null;
    } catch {
      onFail();
    }
  });
  return () => {
    cancelled = true;
    try {
      destroy?.();
    } catch {
      /* */
    }
  };
}
