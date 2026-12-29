/* Text enlarged mode. When the browser's default text size is more than 3% above
   16px, sets data-text-enlarged on <html> so CSS can reflow. Same detection as the
   landing page and the HART design system. */
(function () {
  'use strict';
  var root = document.documentElement;
  var last = 1;
  function measure() {
    var factor = parseFloat(getComputedStyle(root).fontSize) / 16 || 1;
    var on = factor > 1.03;
    if (factor === last && root.hasAttribute('data-text-enlarged') === on) return;
    last = factor;
    root.toggleAttribute('data-text-enlarged', on);
    root.style.setProperty('--text-factor', String(factor));
    document.dispatchEvent(new Event('textsizechange'));
  }
  function init() {
    var probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:absolute;top:0;inset-inline-start:0;width:1rem;height:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(probe);
    window.addEventListener('resize', measure);
    measure();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
