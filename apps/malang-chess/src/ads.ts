import { pauseForAd } from './sound';
import { loadFullScreenAd, showFullScreenAd, TossAds } from '@apps-in-toss/web-framework';

// 테스트 빌드(VITE_AD_TEST=1)에서는 토스가 제공하는 테스트용 광고 ID를 써요.
// 운영 광고 ID로 테스트하면 제재받을 수 있어서 꼭 나눠요.
const TEST = import.meta.env.VITE_AD_TEST === '1';

/** 힌트 리워드 광고 */
export const REWARD_AD_ID = TEST ? 'ait-ad-test-rewarded-id' : 'ait.v2.live.81ec0d7296a849c9';
/** 하단 배너 광고 */
export const BANNER_AD_ID = TEST ? 'ait-ad-test-banner-id' : 'ait.v2.live.0b8edced02034353';

let rewardLoaded = false;
let rewardLoading = false;

function fullScreenSupported() {
  try {
    return loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false;
  }
}

/** 토스 앱 안인지 (광고를 쓸 수 있는지) */
export function adsAvailable() {
  return fullScreenSupported();
}

/** 퍼즐 화면에 들어오면 힌트 광고를 미리 불러와요 */
export function preloadReward() {
  if (!fullScreenSupported() || rewardLoaded || rewardLoading) return;
  rewardLoading = true;
  try {
    loadFullScreenAd({
      options: { adGroupId: REWARD_AD_ID },
      onEvent: (e) => {
        if (e.type === 'loaded') {
          rewardLoaded = true;
          rewardLoading = false;
        }
      },
      onError: () => {
        rewardLoaded = false;
        rewardLoading = false;
      },
    });
  } catch {
    rewardLoading = false;
  }
}

export type RewardResult = 'rewarded' | 'closed' | 'unavailable';

/**
 * 힌트 광고를 보여줘요. 끝까지 보면 'rewarded'.
 * - 'closed': 중간에 닫아서 보상이 없어요.
 * - 'unavailable': 토스 밖이거나 광고가 없어요. (이때는 힌트를 그냥 줘요)
 */
export function showReward(): Promise<RewardResult> {
  return new Promise((resolve) => {
    if (!fullScreenSupported() || !rewardLoaded) {
      preloadReward();
      resolve('unavailable');
      return;
    }
    let earned = false;
    let done = false;
    const finish = (r: RewardResult) => {
      if (done) return;
      done = true;
      rewardLoaded = false;
      pauseForAd(false);
      clearTimeout(timer);
      // 다음 힌트를 위해 다시 불러와 둬요
      setTimeout(preloadReward, 300);
      resolve(r);
    };
    const timer = setTimeout(() => finish(earned ? 'rewarded' : 'unavailable'), 60000);
    pauseForAd(true);
    try {
      showFullScreenAd({
        options: { adGroupId: REWARD_AD_ID },
        onEvent: (e) => {
          if (e.type === 'userEarnedReward') earned = true;
          if (e.type === 'dismissed') finish(earned ? 'rewarded' : 'closed');
          if (e.type === 'failedToShow') finish('unavailable');
        },
        onError: () => finish(earned ? 'rewarded' : 'unavailable'),
      });
    } catch {
      finish('unavailable');
    }
  });
}

// ---------------- 하단 배너 ----------------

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

/** 하단에 배너를 붙여요. 돌려준 함수를 부르면 떼어내요. */
export function attachBottomBanner(el: HTMLElement, onFail: () => void): () => void {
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
