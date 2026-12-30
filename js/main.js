/**
 * Faril Putra Pratama Portfolio — Orchestrator & Entry Point
 */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof initThemeToggle === 'function') initThemeToggle();
  if (typeof initLanguageToggle === 'function') initLanguageToggle();
  if (typeof initNavbarScrollSpy === 'function') initNavbarScrollSpy();

  if (typeof initHeroDotMatrix === 'function') initHeroDotMatrix();
  if (typeof initFooterDots === 'function') initFooterDots();
  if (typeof initHalftoneBackdrop === 'function') initHalftoneBackdrop();
  if (typeof initCommunityDither === 'function') initCommunityDither();
  if (typeof initScrambleButtons === 'function') initScrambleButtons();
  if (typeof initFaqAccordion === 'function') initFaqAccordion();
  if (typeof initNaviableTabs === 'function') initNaviableTabs();
  if (typeof initSpotlightPrompt === 'function') initSpotlightPrompt();

  if (typeof initAeternaSimulator === 'function') initAeternaSimulator();
  if (typeof initPykasiSimulator === 'function') initPykasiSimulator();
  if (typeof initQrAttendanceSimulator === 'function') initQrAttendanceSimulator();
  if (typeof initTvSlideshowSimulator === 'function') initTvSlideshowSimulator();

  if (typeof initRepoArchive === 'function') initRepoArchive();
  if (typeof initDeveloperActivityMatrix === 'function') initDeveloperActivityMatrix();

  if (typeof initCliDrawer === 'function') initCliDrawer();
  if (typeof initCertificateModal === 'function') initCertificateModal();
});
