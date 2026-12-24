/* The catalog stays in view while scrolling advances or rewinds its video. */
(() => {
  const runway = document.querySelector(".catalog-runway");
  if (!runway) return;

  const spread = runway.querySelector(".catalog-spread");
  const video = runway.querySelector(".catalog-video");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let scheduledFrame = 0;


  // Give page turns more scroll distance so the motion is easier to see.
  const turnScrollMultiplier = 4.
  const pageTurns = [[144, 219], [363, 438], [639, 714], [875, 950], [1105, 1180]];
  const extraTurnFrames = pageTurns.reduce((total, [start, end]) => total + (end - start) * (turnScrollMultiplier - 1), 0);

  function scrollTime(progress) {
    const frameRate = 60;
    let frame = progress * (video.duration * frameRate - 1 + extraTurnFrames);
    for (const [start, end] of pageTurns) {
      if (frame <= start) break;
      const extraLength = (end - start) * (turnScrollMultiplier - 1);
      if (frame < end + extraLength) return (start + (frame - start) / turnScrollMultiplier) / frameRate;
      frame -= extraLength;
    }
    return frame / frameRate;
  }

  function syncVideo() {
    scheduledFrame = 0;
    if (!runway.classList.contains("is-scroll-driven") || video.seeking || !Number.isFinite(video.duration)) return;

    const stickyTop = parseFloat(getComputedStyle(spread).top);
    const travel = runway.offsetHeight - spread.offsetHeight;
    if (travel <= 0) return;

    const progress = Math.min(1, Math.max(0, (stickyTop - runway.getBoundingClientRect().top) / travel));
    const time = scrollTime(progress);
    if (Math.abs(video.currentTime - time) > 1 / 60) video.currentTime = time;
  }

  function scheduleSync() {
    if (!scheduledFrame) scheduledFrame = requestAnimationFrame(syncVideo);
  }

  function configurePlayback() {
    const scrollDriven = !motion.matches;
    runway.classList.toggle("is-scroll-driven", scrollDriven);
    video.controls = !scrollDriven;
    if (scrollDriven) {
      video.pause();
      scheduleSync();
    }
  }

  window.addEventListener("scroll", scheduleSync, { passive: true });
  window.addEventListener("resize", scheduleSync);
  video.addEventListener("loadedmetadata", scheduleSync);
  video.addEventListener("seeked", scheduleSync);
  motion.addEventListener("change", configurePlayback);
  configurePlayback();
})();
