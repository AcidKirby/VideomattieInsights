
export async function json(name) {
    const response = await fetch(`data/${name}.json`);

    if (!response.ok) {
        throw Error(`Data ontbreekt: ${name}`);
    }

    return response.json();
}

export const esc = x => String(x).replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);
