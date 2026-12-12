import { useEffect, useRef } from "react";
import styles from "./styles/index.module.scss";

const SCROLL_IDLE_MS = 200;

const Walker = () => {
  const walkerRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let lastScrollY = window.scrollY;

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const percent = scrollable > 0
        ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))
        : 100;
      walkerRef.current?.style.setProperty("--move", `${percent}%`);
      walkerRef.current?.style.setProperty("opacity", percent > 0 && percent < 100 ? "1" : "0");
      progressRef.current?.setAttribute("aria-valuenow", String(Math.round(percent)));
    };

    const onScroll = () => {
      const scrollY = window.scrollY;
      walkerRef.current?.classList.toggle(styles.returning, scrollY < lastScrollY);
      lastScrollY = scrollY;
      walkerRef.current?.style.setProperty("animation-play-state", "running");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        walkerRef.current?.style.setProperty("animation-play-state", "paused");
      }, SCROLL_IDLE_MS);
      update();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      <span
        id="js-walker"
        data-testid="js-walker-test-id"
        aria-hidden="true"
        className={styles.walker}
        ref={walkerRef}
      />
      <span
        id="js-progressbar"
        data-testid="js-progressbar-test-id"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        className={styles.srOnly}
        ref={progressRef}
      />
    </>
  );
};

export default Walker;
