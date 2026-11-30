// 진동(햅틱). 토스 안에서만 울리고, 설정에서 끌 수 있어요.
import { Device, generateHapticFeedback } from '@apps-in-toss/web-framework';

export type Haptic = 'tickWeak' | 'tap' | 'tickMedium' | 'softMedium' | 'basicWeak' | 'basicMedium' | 'success' | 'error' | 'wiggle' | 'confetti';

let on = true;
export function setHapticOn(v: boolean) {
  on = v;
}

export function haptic(type: Haptic) {
  if (!on) return;
  try {
    const fn = Device?.triggerHaptic ?? generateHapticFeedback;
    const r = fn({ type });
    r?.catch?.(() => {});
  } catch {
    /* 토스 밖(웹)에서는 조용히 넘어가요 */
  }
}
