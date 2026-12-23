/* HEXAKU — Capacitor 네이티브 보강 레이어 (v2)
 * 웹(브라우저·GitHub Pages)에서는 아무 동작도 하지 않는다. */
(function () {
  'use strict';

  var Cap = window.Capacitor;
  if (!Cap || typeof Cap.isNativePlatform !== 'function' || !Cap.isNativePlatform()) return;

  var P = Cap.Plugins || {};
  var App = P.App;
  var StatusBar = P.StatusBar;

  /* ---------- 테마 색상에 맞춰 안드로이드 상태바 동기화 ---------- */
  function syncStatusBar(hexColor, isLight) {
    if (!StatusBar) return;
    try {
      StatusBar.setBackgroundColor({ color: hexColor || '#39281A' });
      StatusBar.setStyle({ style: isLight ? 'LIGHT' : 'DARK' });
      StatusBar.setOverlaysWebView({ overlay: false });
    } catch (_) {}
  }
  window.hexakuSyncStatusBar = syncStatusBar;
  syncStatusBar('#39281A');

  /* ---------- 안드로이드 하드웨어 뒤로가기 ---------- */
  function openScreen() {
    return document.querySelector('.screen.on');
  }
  function tap(sel, root) {
    var el = (root || document).querySelector(sel);
    if (el) { el.click(); return true; }
    return false;
  }

  if (App) {
    window.hexakuExitApp = function () {
      try { App.exitApp(); } catch (_) {}
    };
    window.hexakuOpenStoreReview = function () {
      if (window.HexakuNative && typeof window.HexakuNative.openPlayStoreReview === 'function') {
        try { window.HexakuNative.openPlayStoreReview(); return; } catch (_) {}
      }
      var webUrl = 'https://play.google.com/store/apps/details?id=com.jmedi.hexaku';
      try { window.open(webUrl, '_blank', 'noopener'); } catch (_) {}
    };
    App.addListener('backButton', function () {
      if (typeof window.hexakuOnBackButton === 'function') {
        try {
          if (window.hexakuOnBackButton() === true) return;
        } catch (_) {}
      }
      var cur = openScreen();

      // 1) 아무 화면도 안 열림 = 게임 플레이 중 → 메뉴 확인창 띄우기
      if (!cur) { tap('#menuBtn'); return; }

      switch (cur.id) {
        case 'confirmScreen': tap('#confirmNo'); return;
        case 'helpScreen': tap('#tutSkip'); return;
        case 'lbScreen':
        case 'styleScreen':
        case 'optScreen': tap('[data-back]', cur); return;
        case 'menu':
        default:
          try { App.exitApp(); } catch (_) {}
          return;
      }
    });

    /* ---------- 앱 백그라운드 전환 시 저장 + 오디오 일시정지/복귀 ---------- */
    App.addListener('appStateChange', function (state) {
      if (state && state.isActive === false) {
        try {
          if (typeof window.hexakuPauseAudio === 'function') window.hexakuPauseAudio();
          else document.dispatchEvent(new Event('visibilitychange'));
        } catch (_) {}
      } else if (state && state.isActive === true) {
        try {
          if (typeof window.hexakuResumeAudio === 'function') window.hexakuResumeAudio();
        } catch (_) {}
      }
    });
  }
})();
