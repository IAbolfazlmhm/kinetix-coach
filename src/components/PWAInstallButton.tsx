import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { Language } from '../types/workout';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  lang: Language;
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled && variant === 'compact') {
    return null;
  }

  if (variant === 'card') {
    return (
      <>
        <div className="flex flex-col gap-3 rounded-2xl border border-[#C8F135]/25 bg-gradient-to-br from-[#141A12] via-[#13161E] to-[#0E1117] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C8F135]/15 text-[#C8F135]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-white">
                {isInstalled
                  ? lang === 'fa'
                    ? 'اپلیکیشن برای استفاده آفلاین نصب شده است'
                    : 'App Installed for Offline Gym Use'
                  : lang === 'fa'
                    ? 'نصب روی گوشی (کارکرد ۱۰۰٪ آفلاین در باشگاه)'
                    : 'Install on Phone (100% Offline in Gym)'}
              </div>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                {isInstalled
                  ? lang === 'fa'
                    ? 'تمام تمرین‌ها، انیمیشن‌های سه‌بعدی و رکوردهای شما بدون نیاز به اینترنت در دسترس هستند.'
                    : 'All workouts, 3D animations, and logs are cached locally and work with zero internet.'
                  : lang === 'fa'
                    ? 'با نصب روی صفحه اصلی، حتی بدون اینترنت داخل باشگاه هم اپ کامل و فوری باز می‌شود.'
                    : 'Add to your home screen so the full 3D app opens instantly even without gym internet.'}
              </p>
            </div>
          </div>

          {isInstalled ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#C8F135]">
              <CheckCircle2 className="h-4 w-4" />
              <span>{lang === 'fa' ? 'آماده آفلاین' : 'Offline Ready'}</span>
            </span>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C8F135] px-4 py-2 text-xs font-extrabold text-[#0A0B0E] transition hover:brightness-105 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              <span>{lang === 'fa' ? 'نصب اپلیکیشن' : 'Install App'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#C8F135]/40 bg-[#C8F135]/12 px-4 py-2 text-xs font-bold text-[#C8F135] transition hover:bg-[#C8F135]/20"
            >
              <Download className="h-4 w-4" />
              <span>{lang === 'fa' ? 'راهنمای نصب آفلاین' : 'How to Install'}</span>
            </button>
          )}
        </div>

        {showGuide && <InstallGuideModal lang={lang} isIOS={isIOS} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  // Compact header / inline button
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#C8F135]/35 bg-[#C8F135]/12 px-3 py-1.5 text-xs font-bold text-[#C8F135] transition hover:bg-[#C8F135]/20"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{lang === 'fa' ? 'نصب آفلاین' : 'Install'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/12 bg-[#141821] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-[#1B202C]"
        >
          <Download className="h-3.5 w-3.5 text-[#C8F135]" />
          <span>{lang === 'fa' ? 'نصب iOS' : 'Install'}</span>
        </button>
        {showGuide && <InstallGuideModal lang={lang} isIOS={true} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  return null;
};

const InstallGuideModal: React.FC<{
  lang: Language;
  isIOS: boolean;
  onClose: () => void;
}> = ({ lang, isIOS, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
    role="dialog"
    aria-modal="true"
  >
    <div className="w-full max-w-md space-y-4 rounded-t-3xl border border-white/10 bg-[#13161E] p-5 shadow-2xl sm:rounded-2xl">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-white">
          {isIOS
            ? lang === 'fa'
              ? 'نصب روی آیفون (Safari)'
              : 'Install on iPhone (Safari)'
            : lang === 'fa'
              ? 'نصب روی گوشی برای استفاده آفلاین'
              : 'Install on Phone for Offline Use'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === 'fa' ? 'بستن' : 'Close'}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-zinc-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <ol className="space-y-3 text-xs leading-relaxed text-zinc-300">
        {isIOS ? (
          <>
            <li className="flex items-start gap-2.5">
              <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C8F135]/15 text-[11px] font-bold text-[#C8F135]">
                1
              </span>
              <span>
                {lang === 'fa' ? (
                  <>
                    در پایین مرورگر Safari دکمه <strong>اشتراک‌گذاری (Share)</strong>{' '}
                    <Share className="inline h-3.5 w-3.5 text-[#C8F135]" /> را لمس کنید.
                  </>
                ) : (
                  <>
                    Tap the <strong>Share</strong> button{' '}
                    <Share className="inline h-3.5 w-3.5 text-[#C8F135]" /> in Safari&apos;s toolbar.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C8F135]/15 text-[11px] font-bold text-[#C8F135]">
                2
              </span>
              <span>
                {lang === 'fa'
                  ? 'به پایین اسکرول کنید و گزینه Add to Home Screen (افزودن به صفحه اصلی) را بزنید.'
                  : 'Scroll down and tap Add to Home Screen.'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C8F135]/15 text-[11px] font-bold text-[#C8F135]">
                3
              </span>
              <span>
                {lang === 'fa'
                  ? 'یک بار در خانه اپ را باز کنید تا کل فایل‌ها و انیمیشن‌های سه‌بعدی در حافظه کش شوند — از آن به بعد در باشگاه بدون اینترنت کامل کار می‌کند!'
                  : 'Open the app once while online so all 3D demos and data cache locally—after that, it works 100% offline in your gym!'}
              </span>
            </li>
          </>
        ) : (
          <>
            <li className="flex items-start gap-2.5">
              <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C8F135]/15 text-[11px] font-bold text-[#C8F135]">
                1
              </span>
              <span>
                {lang === 'fa'
                  ? 'در مرورگر Chrome منوی سه‌نقطه بالا را بزنید و گزینه «نصب اپلیکیشن» (Install App / Add to Home screen) را انتخاب کنید.'
                  : 'Open the browser menu (⋮) in Chrome and select Install App / Add to Home Screen.'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#C8F135]/15 text-[11px] font-bold text-[#C8F135]">
                2
              </span>
              <span>
                {lang === 'fa'
                  ? 'کل برنامه، تایمرها و انیمیشن‌های سه‌بعدی به صورت خودکار برای استفاده کاملاً آفلاین ذخیره می‌شوند.'
                  : 'The entire app, timers, and 3D animations are automatically cached for complete offline gym access.'}
              </span>
            </li>
          </>
        )}
      </ol>

      <button
        type="button"
        onClick={onClose}
        className="min-h-[44px] w-full rounded-xl bg-[#C8F135] py-2.5 text-xs font-extrabold text-[#0A0B0E]"
      >
        {lang === 'fa' ? 'متوجه شدم' : 'Got It'}
      </button>
    </div>
  </div>
);

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 start-4 z-50 flex items-center gap-2 rounded-xl border border-amber-400/35 bg-[#1B170E] px-3 py-2 text-xs font-semibold text-amber-200 shadow-lg md:bottom-5"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-400" />
      <span>
        {lang === 'fa'
          ? 'حالت آفلاین باشگاه — تمام اطلاعات امن و محلی ذخیره می‌شوند'
          : 'Offline Gym Mode — All workouts & 3D guides work locally'}
      </span>
    </div>
  );
};
