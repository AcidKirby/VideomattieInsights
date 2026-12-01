
import { json } from './data.js';
import { loadSection, hydrate } from './section-loader.js';
import { createPresentation } from './presentation.js';

const $ = id => document.getElementById(id);

let sections = [];
let data;
let index = 0;
let mode = 'explore';
let controller;
let seq = 0;

const presentation = createPresentation({
    next: () => go(index + 1),

    canNext: () => index < sections.length - 1,

    changed: playing => {
        $('play').textContent =
            playing ? 'Pauzeren' : 'Afspelen';

        $('play').setAttribute(
            'aria-pressed',
            String(playing)
        );
    },

    progress: p => {
        if (!sections.length) return;

        const value = Math.round(
            (index + p) / sections.length * 100
        );

        $('progress').style.width = `${value}%`;

        $('progress').parentElement.setAttribute(
            'aria-valuenow',
            value
        );
    }
});

function menu(open) {
    $('sidebar').classList.toggle('open', open);

    $('menu').setAttribute(
        'aria-expanded',
        String(open)
    );
}

function setMode(m) {
    mode = m;

    document.body.classList.toggle(
        'presentation',
        m === 'presentation'
    );

    $('mode').textContent =
        m === 'presentation'
            ? 'Explore mode'
            : 'Presentation mode';

    $('mode').setAttribute(
        'aria-pressed',
        String(m === 'presentation')
    );

    menu(false);

    if (m === 'explore') {
        presentation.pause();
    }
}

function go(i) {
    if (i >= 0 && i < sections.length) {
        const hash = '#' + sections[i].id;

        if (location.hash === hash) {
            render();
        } else {
            location.hash = hash;
        }
    }
}

async function render() {
    if (!sections.length) return;

    const [id, anchor] = location.hash
        .slice(1)
        .split('/');

    index = Math.max(
        0,
        sections.findIndex(s => s.id === id)
    );

    const current = sections[index];
    const token = ++seq;

    controller?.abort();
    controller = new AbortController();

    presentation.reset(current.duration);

    $('content').setAttribute('aria-busy', 'true');

    try {
        const html = await loadSection(
            current.id,
            controller.signal
        );

        if (token !== seq) return;

        $('content').innerHTML = html;

        hydrate(current.id, data);

        for (const a of $('nav').children) {
            if (a.dataset.id === current.id) {
                a.setAttribute('aria-current', 'page');
            } else {
                a.removeAttribute('aria-current');
            }
        }

        $('counter').textContent =
            `${String(index + 1).padStart(2, '0')} / ${sections.length}`;

        $('prev').disabled = index === 0;
        $('next').disabled = index === sections.length - 1;
        $('play').disabled = index === sections.length - 1;

        if (index === sections.length - 1) {
            presentation.pause();
        }

        $('announcement').textContent = current.title;

        menu(false);

        window.scrollTo(0, 0);

       if (anchor) {
    const element = document.getElementById(anchor);

    if (element) {
        element.scrollIntoView({
            block: 'start'
        });
    }
}
    } catch (error) {
        if (
            error.name !== 'AbortError' &&
            token === seq
        ) {
            presentation.pause();
            $('content').textContent = error.message;
        }
    } finally {
        if (token === seq) {
            $('content').removeAttribute('aria-busy');
        }
    }
}

async function init() {
    try {
        const [
            s,
            insights,
            recs,
            results,
            roadmap
        ] = await Promise.all([
            'sections',
            'insights',
            'recommendations',
            'research-results',
            'roadmap'
        ].map(json));

        sections = s;

        data = {
            insights,
            recs,
            results,
            roadmap
        };

        for (const [i, section] of sections.entries()) {
            const a = document.createElement('a');

            a.href = '#' + section.id;
            a.dataset.id = section.id;

            a.textContent =
                `${String(i + 1).padStart(2, '0')}  ${section.title}`;

            $('nav').append(a);
        }

        await render();
    } catch (error) {
        $('content').textContent =
            'Start via een lokale HTTP-server. ' +
            error.message;
    }
}

$('mode').onclick = () => {
    setMode(
        mode === 'explore'
            ? 'presentation'
            : 'explore'
    );
};

$('menu').onclick = () => {
    menu(
        !$('sidebar').classList.contains('open')
    );
};

$('prev').onclick = () => go(index - 1);

$('next').onclick = () => go(index + 1);

$('play').onclick = () => {
    if (mode !== 'presentation') {
        setMode('presentation');
    }

    presentation.toggle(sections[index].duration);
};

$('fullscreen').onclick = async () => {
    try {
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else {
            await document.documentElement.requestFullscreen();
        }
    } catch {
        $('announcement').textContent =
            'Volledig scherm is niet beschikbaar in deze browser.';
    }
};

document.addEventListener('fullscreenchange', () => {
    $('fullscreen').textContent =
        document.fullscreenElement
            ? 'Scherm herstellen'
            : 'Volledig scherm';
});

document.addEventListener('click', e => {
    const button = e.target.closest(
        'button[data-mode],button[data-go]'
    );

    if (!button) return;

    if (button.dataset.mode) {
        setMode(button.dataset.mode);
        go(1);
    }

    if (button.dataset.go) {
        go(
            sections.findIndex(
                s => s.id === button.dataset.go
            )
        );
    }
});

window.addEventListener('hashchange', render);

document.addEventListener('keydown', e => {
    if (
        mode !== 'presentation' ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest(
            'button,select,input,textarea,a,summary'
        )
    ) {
        return;
    }

    if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(index + 1);
    }

    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(index - 1);
    }

    if (e.code === 'Space') {
        e.preventDefault();
        presentation.toggle(sections[index].duration);
    }

    if (e.key === 'Escape') {
        presentation.pause();
        menu(false);
    }
});

init();
