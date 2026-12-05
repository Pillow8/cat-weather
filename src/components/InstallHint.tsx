import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'cat_weather_install_hint_dismissed_v1';

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function writeDismissed(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // Private browsing or quota limits: keep silent and dismiss for current session.
  }
}

function isStandaloneMode(): boolean {
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return mq || iosStandalone;
}

function isIosSafari(): boolean {
  const ua = window.navigator.userAgent;
  const isIos = /iP(hone|ad|od)/.test(ua) || (/Mac/.test(ua) && 'ontouchend' in document);
  const isSafari = /Safari/.test(ua) && !/(CriOS|FxiOS|EdgiOS|OPiOS|MicroMessenger)/.test(ua);
  return isIos && isSafari;
}

export function InstallHint() {
  const [dismissed, setDismissed] = useState<boolean>(() => readDismissed());
  const [standalone, setStandalone] = useState<boolean>(() => isStandaloneMode());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosExpanded, setIosExpanded] = useState(false);

  const showIosGuide = !standalone && isIosSafari();

  useEffect(() => {
    const media = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayChange = () => setStandalone(isStandaloneMode());
    media?.addEventListener?.('change', onDisplayChange);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      media?.removeEventListener?.('change', onDisplayChange);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (dismissed || standalone) {
    return null;
  }

  if (!deferredPrompt && !showIosGuide) {
    return null;
  }

  const handleDismiss = () => {
    writeDismissed();
    setDismissed(true);
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setStandalone(true);
      }
    } finally {
      setDeferredPrompt(null);
    }
  };

  return (
    <aside className="install-hint" aria-label="添加到手机桌面提示">
      <div className="install-hint__row">
        <span>把「小猫天气」放到手机桌面，打开就能看</span>
        <div className="install-hint__actions">
          {deferredPrompt ? (
            <button type="button" className="install-hint__cta" onClick={handleAndroidInstall}>
              添加
            </button>
          ) : (
            <button
              type="button"
              className="install-hint__cta"
              aria-expanded={iosExpanded}
              onClick={() => setIosExpanded((v) => !v)}
            >
              {iosExpanded ? '收起' : '怎么加'}
            </button>
          )}
          <button
            type="button"
            className="notice-bar__close"
            aria-label="关闭添加到桌面提示"
            onClick={handleDismiss}
          >
            ×
          </button>
        </div>
      </div>

      {showIosGuide && iosExpanded && (
        <ol className="install-hint__steps">
          <li>点 Safari 底部工具栏的「分享」按钮</li>
          <li>向上滑动并选择「添加到主屏幕」</li>
        </ol>
      )}
    </aside>
  );
}
