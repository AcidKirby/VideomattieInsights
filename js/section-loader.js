
import { esc } from './data.js';

import {
    bars,
    metrics,
    donut,
    distribution,
    stackedBar,
    rating,
    questionVisual
} from './charts.js';

const find = id => document.getElementById(id);

function setHTML(id, html) {
    const element = find(id);

    if (element) {
        element.innerHTML = html;
    }
}

function setText(id, text) {
    const element = find(id);

    if (element) {
        element.textContent = text;
    }
}

export async function loadSection(id, signal) {
    const response = await fetch(
        `sections/${encodeURIComponent(id)}.html`,
        { signal }
    );

    if (!response.ok) {
        throw new Error('Onderdeel kon niet geladen worden.');
    }

    return response.text();
}

function extractRatio(text) {
    const match = String(text).match(
        /^(\d+)\s+van\s+(\d+)/
    );

    if (!match) {
        return null;
    }

    const count = Number(match[1]);
    const total = Number(match[2]);

    if (total <= 0 || count > total) {
        return null;
    }

    return { count, total };
}

function renderInsightVisual(insight, results) {
    const ratio = extractRatio(insight.finding);

    let content = '';

    switch (insight.id) {
        case 'I01':
            content = bars(
                insight.bars,
                results.surveyN,
                {
                    caption: `Enquête n=${results.surveyN} · Antwoorden kunnen overlappen.`
                }
            );
            break;

        case 'I02':
            content = bars(
                insight.bars,
                results.surveyN,
                {
                    caption: `Enquête n=${results.surveyN} · Verschillende gebruiksaspecten; aantallen zijn niet optelbaar.`
                }
            );
            break;

        case 'I03':
            content = bars(
                insight.bars,
                results.surveyN,
                {
                    caption: `Enquête n=${results.surveyN} · Maximaal drie gewenste onderwerpen per respondent.`
                }
            );
            break;

        case 'I04':
            if (ratio) {
                content = donut({
                    ...ratio,
                    label: 'Zou de groep niet of nauwelijks missen',
                    remainderLabel: 'Overige respondenten',
                    title: 'Een overstap is niet vanzelfsprekend',
                    description:
                        'Een deel van de respondenten ervaart onvoldoende waarde om de huidige groep sterk te missen.'
                });
            }
            break;

        case 'I05':
            content = questionVisual(
                'Welke platformvorm biedt de meeste waarde?',
                'Sociale community, professionele tools of een combinatie daarvan. De voorkeur is nog niet vastgesteld.'
            );
            break;

        case 'I06':
            content = questionVisual(
                'Onder welke voorwaarden willen leden betalen?',
                'De enquête bevatte geen vraag over betaalbereidheid. Er is nog geen onderbouwde prijsstrategie.'
            );
            break;

        case 'I07':
            return '';

        default:
            if (insight.bars?.length) {
                content = bars(
                    insight.bars,
                    results.surveyN,
                    {
                        caption: `Enquête n=${results.surveyN}`
                    }
                );
            }
    }

    if (!content) {
        return '';
    }

    return `
        <div class="insight-visual">
            ${content}
        </div>
    `;
}

function renderInsight(insight, results) {
    const title = String(insight.title)
        .replace(/[.!?]+$/, '');

    return `
        <article class="insight-card"
                 id="${esc(insight.id)}">

            <div class="insight-rail">
                <strong>${esc(insight.id)}</strong>
                <span>${esc(insight.theme)}</span>
            </div>

            <div class="insight-body">
                <span class="status">
                    ${esc(insight.status)}
                </span>

                <h2>${esc(title)}.</h2>

                <p class="insight-finding">
                    ${esc(insight.finding)}
                </p>

                ${renderInsightVisual(insight, results)}

                <div class="implications">
                    <div class="implication">
                        <span class="micro">
                            Productimplicatie
                        </span>

                        <p>${esc(insight.meaning)}</p>
                    </div>

                    <div class="implication">
                        <span class="micro">
                            Volgende stap
                        </span>

                        <p>${esc(insight.action)}</p>
                    </div>
                </div>

                <details>
                    <summary>
                        Onderbouwing en beperkingen
                    </summary>

                    <p>
                        <strong>Bron:</strong>
                        ${esc(insight.source)}
                    </p>

                    <p>
                        ${esc(insight.limitation)}
                    </p>
                </details>
            </div>
        </article>
    `;
}

function renderOpportunity(insight, index) {
    return `
        <article class="opportunity-card">
            <span class="micro">
                Opportunity /
                ${String(index + 1).padStart(2, '0')}
            </span>

            <h3>${esc(insight.theme)}</h3>

            <p>${esc(insight.meaning)}</p>

            <span class="status">
                Nog te onderzoeken
            </span>

            <a href="#research-insights/${encodeURIComponent(insight.id)}">
                Bekijk inzicht ${esc(insight.id)} ↗
            </a>
        </article>
    `;
}


function renderRecommendation(recommendation, insight) {
    return `
        <article
            class="advice-card"
            id="${esc(recommendation.id)}">

            <div class="advice-id">
                ${esc(recommendation.id)}
            </div>

            <div>
                <span class="status">
                    ${esc(recommendation.status)}
                </span>

                <h3>${esc(recommendation.title)}</h3>

                <p>${esc(recommendation.action)}</p>

                <div class="advice-evidence">
                    <span class="micro">
                        Onderzoeksbewijs
                    </span>

                    <p>
                        ${esc(
                            recommendation.evidence ||
                            insight?.finding ||
                            'Onderbouwing nog toe te voegen.'
                        )}
                    </p>
                </div>

                <div class="advice-value-grid">
                    <div class="advice-value">
                        <span class="micro">
                            Verwachte gebruikerswaarde
                        </span>

                        <p>
                            ${esc(recommendation.value)}
                        </p>
                    </div>

                    <div class="advice-value">
                        <span class="micro">
                            Verwachte organisatiewaarde
                        </span>

                        <p>
                            ${esc(
                                recommendation.businessValue ||
                                'Nog te onderzoeken.'
                            )}
                        </p>
                    </div>
                </div>

                ${recommendation.decision ? `
                    <div class="advice-decision">
                        <span class="micro">
                            Aanbevolen vervolgbeslissing
                        </span>

                        <p>
                            ${esc(recommendation.decision)}
                        </p>
                    </div>
                ` : ''}

                <div class="advice-meta">
                    <div>
                        <span class="micro">
                            Voorgestelde focus
                        </span>

                        <strong>
                            ${esc(recommendation.priority)}
                        </strong>
                    </div>

                    <div>
                        <span class="micro">
                            Technische inspanning
                        </span>

                        <strong>
                            ${esc(
                                recommendation.effort ||
                                'Nog in te schatten'
                            )}
                        </strong>
                    </div>
                </div>

                <details>
                    <summary>
                        Onderzoeksbasis en beperkingen
                    </summary>

                    <p>
                        <strong>Bron:</strong>

                        ${esc(
                            recommendation.source ||
                            insight?.source ||
                            'Nog toe te voegen'
                        )}
                    </p>

                    ${insight?.limitation ? `
                        <p>
                            ${esc(insight.limitation)}
                        </p>
                    ` : ''}

                    <p>
                        De verwachte gebruikerswaarde en
                        organisatiewaarde zijn nog niet
                        afzonderlijk gevalideerd.
                    </p>
                </details>

                <div class="concept-footer">

                    ${insight ? `
                        <a href="#research-insights/${
                            encodeURIComponent(insight.id)
                        }">
                            Inzicht ${esc(insight.id)} ↗
                        </a>
                    ` : ''}

                    ${recommendation.design ? `
                        <a href="#design-improvements/${
                            encodeURIComponent(recommendation.design)
                        }">
                            Concept ${esc(recommendation.design)} ↗
                        </a>
                    ` : ''}

                    ${recommendation.validation ? `
                        <a href="#validation/${
                            encodeURIComponent(
                                recommendation.validation
                            )
                        }">
                            Validatieplan ${
                                esc(recommendation.validation)
                            } ↗
                        </a>
                    ` : ''}

                </div>
            </div>
        </article>
    `;
}


function renderRoadmap(rows) {
    return rows.map(
        ([title, status, description], index) => {
            const completed = status
                .toLowerCase()
                .includes('afgerond');

            const current = status
                .toLowerCase()
                .includes('volgende');

            const articleClass = completed
                ? 'completed'
                : current
                    ? 'current'
                    : '';

            const statusClass = completed
                ? 'done'
                : current
                    ? ''
                    : 'open';

            return `
                <article class="${articleClass}">
                    <div class="timeline-number">
                        ${String(index + 1).padStart(2, '0')}
                    </div>

                    <div>
                        <h3>${esc(title)}</h3>
                        <p>${esc(description)}</p>
                    </div>

                    <span class="status ${statusClass}">
                        ${esc(status)}
                    </span>
                </article>
            `;
        }
    ).join('');
}

function fillFilter(select, values) {
    for (const value of new Set(values)) {
        select.add(new Option(value, value));
    }
}

function hydrateSummary(d, byId) {
    const results = d.results;

    setText(
        'summary-community',
        results.community
    );

    setText(
        'summary-respondents',
        results.surveyN
    );

    setText(
        'summary-stakeholders',
        results.stakeholderN
    );

    const findability = byId.I01;

    const ratio = findability
        ? extractRatio(findability.finding)
        : null;

    if (ratio) {
        setHTML(
            'summary-findability',
            donut({
                ...ratio,
                label: 'Problemen met vindbaarheid of structuur',
                centered: true
            })
        );
    }

    const collaboration = byId.I03;

    if (collaboration?.bars?.length) {
        setHTML(
            'summary-chart',
            bars(
                collaboration.bars,
                results.surveyN,
                {
                    caption: 'Meerdere antwoorden mogelijk.'
                }
            )
        );
    }

    setHTML(
        'summary-rating',
        rating(results.rating, 10)
    );

    setText(
        'summary-rating-range',
        `Scores variëren van ${results.ratingRange}.`
    );

    const knowledge = byId.I02;

    if (knowledge?.bars?.length) {
        setHTML(
            'summary-knowledge',
            bars(
                knowledge.bars.slice(0, 2),
                results.surveyN,
                {
                    showScale: false
                }
            )
        );
    }

    setText(
        'summary-source-note',
        `Verkennende enquête (n=${results.surveyN}) en ` +
        `${results.stakeholderN} stakeholderinterviews. ` +
        'De resultaten zijn niet representatief voor de volledige community.'
    );
}

function hydrateAudience(d) {
    const results = d.results;
    const total = results.surveyN;

    setHTML(
        'profiles',
        distribution(results.profiles, total)
    );

    setHTML(
        'experience-chart',
        stackedBar(
            [
                [
                    'Minimaal 10 jaar ervaring',
                    results.experience
                ],
                [
                    'Minder dan 10 jaar ervaring',
                    total - results.experience
                ]
            ],
            total
        )
    );

    setHTML(
        'frequency-chart',
        stackedBar(
            [
                [
                    'Meerdere keren per week of vaker',
                    results.frequent
                ],
                [
                    'Minder vaak',
                    total - results.frequent
                ]
            ],
            total
        )
    );

    setText(
        'audience-source-note',
        `Bron: hoofdstukken 5.2, 5.6, 8 en 9. ` +
        `Enquête n=${total}. ` +
        'De persona’s zijn voorlopige hypothesen.'
    );
}

function hydrateInsights(d) {
    const select = find('theme');

    if (!select) {
        return;
    }

    fillFilter(
        select,
        d.insights.map(insight => insight.theme)
    );

    const draw = () => {
        const filtered = d.insights.filter(
            insight =>
                !select.value ||
                insight.theme === select.value
        );

        setText(
            'insight-count',
            `${filtered.length} van ${d.insights.length} inzichten`
        );

        setHTML(
            'insights',
            filtered
                .map(insight =>
                    renderInsight(insight, d.results)
                )
                .join('')
        );
    };

    select.addEventListener('change', draw);

    draw();
}

function hydrateRecommendations(d, byId) {
    const select = find('status');

    if (!select) {
        return;
    }

    fillFilter(
        select,
        d.recs.map(recommendation =>
            recommendation.status
        )
    );

    const draw = () => {
        const filtered = d.recs.filter(
            recommendation =>
                !select.value ||
                recommendation.status === select.value
        );

        setText(
            'recommendation-count',
            `${filtered.length} van ${d.recs.length} adviezen`
        );

        setHTML(
            'recommendations',
            filtered
                .map(recommendation =>
                    renderRecommendation(
                        recommendation,
                        byId[recommendation.insight]
                    )
                )
                .join('')
        );
    };

    select.addEventListener('change', draw);

    draw();
}

export function hydrate(id, d) {
    const byId = Object.fromEntries(
        d.insights.map(insight => [
            insight.id,
            insight
        ])
    );

    switch (id) {
        case 'executive-summary':
            hydrateSummary(d, byId);
            break;

        case 'target-audience':
            hydrateAudience(d);
            break;

        case 'research-insights':
            hydrateInsights(d);
            break;

        case 'opportunities':
            setHTML(
                'opportunities',
                d.insights
                    .map(renderOpportunity)
                    .join('')
            );
            break;

        case 'recommendations':
            hydrateRecommendations(d, byId);
            break;

        case 'roadmap':
            setHTML(
                'roadmap',
                renderRoadmap(d.roadmap)
            );
            break;

        case 'research-basis':
            setHTML(
                'research-metrics',
                metrics(d.results)
            );
            break;
    }
}
