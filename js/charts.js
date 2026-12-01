
import { esc } from './data.js';

const palette = [
    'var(--chart-red)',
    'var(--chart-red-dark)',
    'var(--chart-pink)',
    'var(--chart-neutral)'
];

function percentage(count, total) {
    const value = Number(count);
    const maximum = Number(total);

    if (
        !Number.isFinite(value) ||
        !Number.isFinite(maximum) ||
        maximum <= 0
    ) {
        return 0;
    }

    return Math.max(
        0,
        Math.min(100, value / maximum * 100)
    );
}

function formatNumber(value) {
    return Number(value).toLocaleString('nl-NL', {
        maximumFractionDigits: 1
    });
}

function formatPercent(count, total) {
    return `${formatNumber(percentage(count, total))}%`;
}

function legend(items) {
    return `
        <div class="donut-legend">
            ${items.map(item => `
                <div class="legend-item">
                    <span
                        class="legend-color"
                        style="background: ${item.color}"
                        aria-hidden="true">
                    </span>

                    <span class="legend-label">
                        ${esc(item.label)}
                    </span>

                    <span class="legend-value">
                        ${esc(item.value)}
                    </span>
                </div>
            `).join('')}
        </div>
    `;
}

export function donut({
    count,
    total,
    label = '',
    remainderLabel = '',
    title = '',
    description = '',
    centered = false
}) {
    const value = percentage(count, total);
    const displayValue = formatPercent(count, total);

    const legendItems = remainderLabel
        ? [
            {
                label,
                value: count,
                color: palette[0]
            },
            {
                label: remainderLabel,
                value: total - count,
                color: 'var(--chart-track)'
            }
        ]
        : [];

    const hasDescription =
        title || description || legendItems.length;

    return `
        <div class="chart-container">
            <div class="donut-layout ${
                centered || !hasDescription
                    ? 'centered'
                    : ''
            }">

                <div class="donut-chart"
                     role="img"
                     aria-label="${esc(label)}:
                         ${esc(count)} van ${esc(total)}">

                    <svg viewBox="0 0 120 120"
                         aria-hidden="true">

                        <circle
                            class="donut-track"
                            cx="60"
                            cy="60"
                            r="48">
                        </circle>

                        <circle
                            class="donut-progress"
                            cx="60"
                            cy="60"
                            r="48"
                            pathLength="100"
                            stroke-dasharray="${value} 100"
                            style="
                                --donut-value: ${value};
                                ${value === 0 ? 'opacity: 0;' : ''}
                            ">
                        </circle>
                    </svg>

                    <div class="donut-center">
                        <strong>${esc(displayValue)}</strong>

                        <span>
                            ${esc(count)} van ${esc(total)}
                        </span>
                    </div>
                </div>

                ${hasDescription ? `
                    <div class="donut-description">
                        ${title ? `
                            <h3>${esc(title)}</h3>
                        ` : ''}

                        ${description ? `
                            <p>${esc(description)}</p>
                        ` : ''}

                        ${legend(legendItems)}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

export function distribution(rows, total) {
    const values = rows.map(([label, count], index) => ({
        label,
        count: Number(count),
        color: palette[index % palette.length]
    }));

    const sum = values.reduce(
        (result, item) => result + item.count,
        0
    );

    const valid =
        total > 0 &&
        values.every(item =>
            Number.isFinite(item.count) &&
            item.count >= 0
        ) &&
        Math.abs(sum - total) < 0.0001;

    if (!valid) {
        return bars(rows, total);
    }

    let offset = 0;

    const segments = values.map((item, index) => {
        const size = percentage(item.count, total);

        const dash = Math.max(
            0,
            size - Math.min(1, size * 0.15)
        );

        const segment = item.count > 0
            ? `
                <circle
                    class="donut-segment"
                    cx="60"
                    cy="60"
                    r="46"
                    pathLength="100"
                    stroke="${item.color}"
                    stroke-dasharray="${dash} ${100 - dash}"
                    stroke-dashoffset="${-offset}"
                    style="animation-delay: ${index * 100}ms">
                </circle>
            `
            : '';

        offset += size;

        return segment;
    }).join('');

    return `
        <div class="chart-container distribution-layout">

            <div class="donut-chart"
                 role="img"
                 aria-label="${esc(
                     values.map(item =>
                         `${item.label}: ${item.count}`
                     ).join(', ')
                 )}">

                <svg viewBox="0 0 120 120"
                     aria-hidden="true">

                    <circle
                        cx="60"
                        cy="60"
                        r="46"
                        fill="none"
                        stroke="var(--chart-track)"
                        stroke-width="19">
                    </circle>

                    ${segments}
                </svg>

                <div class="donut-center">
                    <strong>${esc(total)}</strong>
                    <span>Respondenten</span>
                </div>
            </div>

            ${legend(values.map(item => ({
                label: item.label,
                color: item.color,
                value: `${item.count} · ${
                    formatPercent(item.count, total)
                }`
            })))}
        </div>
    `;
}

export function bars(
    rows,
    total,
    {
        caption = '',
        showScale = true
    } = {}
) {
    return `
        <div class="chart-container">

            <div class="chart-bars"
                 aria-label="Antwoorden van ${esc(total)} respondenten">

                ${rows.map(([label, count], index) => `
                    <div class="chart-bar-item">
                        <div class="chart-bar-label">
                            <span>${esc(label)}</span>
                            <strong>${esc(count)}</strong>
                        </div>

                        <div class="chart-bar-track"
                             aria-hidden="true">

                            <div
                                class="chart-bar-fill"
                                style="
                                    width: ${percentage(count, total)}%;
                                    animation-delay: ${index * 80}ms;
                                ">
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            ${showScale ? `
                <div class="chart-scale" aria-hidden="true">
                    <span>0</span>
                    <span>${esc(formatNumber(total / 2))}</span>
                    <span>${esc(total)} respondenten</span>
                </div>
            ` : ''}

            ${caption ? `
                <p class="chart-caption">
                    ${esc(caption)}
                </p>
            ` : ''}
        </div>
    `;
}

export function stackedBar(rows, total) {
    const values = rows.map(([label, count], index) => ({
        label,
        count: Number(count),
        color: palette[index % palette.length]
    }));

    const sum = values.reduce(
        (result, item) => result + item.count,
        0
    );

    if (
        total <= 0 ||
        values.some(item =>
            !Number.isFinite(item.count) ||
            item.count < 0
        ) ||
        Math.abs(sum - total) > 0.0001
    ) {
        return bars(rows, total);
    }

    return `
        <div class="stacked-chart">

            <div class="stacked-track"
                 role="img"
                 aria-label="${esc(
                     values.map(item =>
                         `${item.label}: ${item.count}`
                     ).join(', ')
                 )}">

                ${values
                    .filter(item => item.count > 0)
                    .map((item, index) => `
                        <div
                            class="stacked-segment"
                            style="
                                flex: ${item.count};
                                background: ${item.color};
                                animation-delay: ${index * 100}ms;
                            ">
                        </div>
                    `).join('')}
            </div>

            ${legend(values.map(item => ({
                label: item.label,
                color: item.color,
                value: item.count
            })))}
        </div>
    `;
}

export function rating(value, maximum = 10) {
    return `
        <div class="rating-display"
             role="img"
             aria-label="Gemiddelde beoordeling:
                 ${esc(formatNumber(value))} op ${esc(maximum)}">

            <div class="rating-value">
                ${esc(formatNumber(value))}
                <small>/ ${esc(maximum)}</small>
            </div>

            <div class="rating-track"
                 aria-hidden="true">

                <div
                    class="rating-fill"
                    style="width: ${percentage(value, maximum)}%">
                </div>
            </div>

            <div class="rating-scale"
                 aria-hidden="true">
                <span>0</span>
                <span>${esc(maximum / 2)}</span>
                <span>${esc(maximum)}</span>
            </div>
        </div>
    `;
}

export function questionVisual(title, description) {
    return `
        <div class="chart-question">
            <div class="chart-question-symbol"
                 aria-hidden="true">
                ?
            </div>

            <div>
                <h3>${esc(title)}</h3>
                <p>${esc(description)}</p>
            </div>
        </div>
    `;
}

export function metrics(d) {
    const items = [
        {
            value: d.community,
            label: 'Communityleden volgens de onderzoeksbron'
        },
        {
            value: d.surveyN,
            label: 'Enquêterespondenten'
        },
        {
            value: d.stakeholderN,
            label: 'Stakeholderinterviews'
        },
        {
            value: `${formatNumber(d.rating)}/10`,
            label: 'Gemiddelde communitywaardering'
        }
    ];

    return items.map((item, index) => `
        <article class="metric">
            <span class="metric-index">
                / ${String(index + 1).padStart(2, '0')}
            </span>

            <strong>${esc(item.value)}</strong>
            <span>${esc(item.label)}</span>
        </article>
    `).join('');
}
