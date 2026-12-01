
export function createPresentation({
    next,
    canNext,
    changed,
    progress
}) {
    let timer = null;
    let started = 0;
    let duration = 0;
    let playing = false;

    function stop() {
        if (timer !== null) {
            clearInterval(timer);
        }

        timer = null;
    }

    function pause() {
        stop();
        playing = false;
        changed(false);
    }

    function reset(seconds) {
        stop();

        duration = seconds * 1000;
        started = performance.now();

        progress(0);

        if (playing) {
            timer = setInterval(() => {
                const percentage = Math.min(
                    1,
                    (performance.now() - started) / duration
                );

                progress(percentage);

                if (percentage === 1) {
                    stop();

                    if (canNext()) {
                        next();
                    } else {
                        pause();
                    }
                }
            }, 100);
        }
    }

    return {
        reset,
        pause,

        toggle(seconds) {
            if (playing) {
                pause();
                return;
            }

            if (!canNext()) {
                return;
            }

            playing = true;
            changed(true);
            reset(seconds);
        },

        get playing() {
            return playing;
        }
    };
}
