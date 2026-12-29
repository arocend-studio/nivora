import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';

export function initNativeShell(onBackPress) {
  if (!Capacitor.isNativePlatform()) return () => {};

  StatusBar.setStyle({ style: Style.Light }).catch(() => {});

  const handle = CapApp.addListener('backButton', ({ canGoBack }) => {
    if (onBackPress && onBackPress()) return;
    if (canGoBack) {
      window.history.back();
    } else {
      CapApp.exitApp();
    }
  });

  return () => {
    handle.then((listener) => listener.remove()).catch(() => {});
  };
}
