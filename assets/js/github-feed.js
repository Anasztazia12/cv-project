(() => {
    const box = document.getElementById('gh-feed');
    if (!box) return;

    const USER = 'Anasztazia12';
    const CACHE_KEY = 'gh-feed-v1';
    const CACHE_MS = 60 * 60 * 1000;
    const SHOW = 4;
    const LANG_COLOURS = { HTML: '#e34c26', CSS: '#563d7c', JavaScript: '#f1e05a', Python: '#3572A5', 'C#': '#178600', TypeScript: '#3178c6' };
    const FALLBACK = {
        'milestone-4': ['The Old Ferryman', 'Pub food ordering: menu, collection times and a screen for the kitchen.'],
        milestone3: ['WorkCafe', 'Café finder for remote workers with a map, accounts and automated tests.'],
        'pt-client-manager': ['PT Client Manager', 'Client manager for personal trainers.'],
        portfolio: ['Portfolio', 'My developer portfolio: case studies, CV and a 3D project orbit.'],
        'cv-project': ['CV website', 'This site: my responsive CV and project portfolio.'],
        budgeting: ['Budgeting App', 'Budgeting with debt tracking, forecasts and unit tests.'],
        'fishing-logbook': ['Fishing Logbook', 'Offline-first catch log with photos, synced to Supabase.'],
        'Maths-Challenge': ['Maths Challenge', 'Timed maths game for children, with progress tracking.']
    };

    const pretty = (name) => name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ago = (iso) => {
        const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
        const sec = (new Date(iso) - Date.now()) / 1000;
        const steps = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
        for (const [unit, size] of steps) if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
        return 'just now';
    };

    const render = ({ repos, total }) => {
        const list = repos.filter((r) => !r.fork && !r.archived).slice(0, SHOW);
        if (!list.length) return;
        const items = list.map((r) => {
            const [title, fallback] = FALLBACK[r.name] || [pretty(r.name), ''];
            const desc = r.description || fallback;
            const lang = r.language ? `<span class="gh-lang"><span class="gh-dot" style="background:${LANG_COLOURS[r.language] || '#8b95a7'}"></span>${esc(r.language)}</span>` : '';
            return `<li><a class="gh-repo" href="${esc(r.html_url)}" target="_blank" rel="noopener">
                <span class="gh-name">${esc(title)}</span>
                ${desc ? `<span class="gh-desc">${esc(desc)}</span>` : ''}
                <span class="gh-meta">${lang}<span>Updated ${esc(ago(r.pushed_at))}</span></span>
            </a></li>`;
        }).join('');
        box.innerHTML = `<div class="project-subtitle project-group-header">
                <h3>Latest on GitHub</h3>
                <p class="gh-stats"><span><strong>${total}</strong> public repositories</span><span>Last push <strong>${esc(ago(list[0].pushed_at))}</strong></span></p>
            </div>
            <ul class="gh-list">${items}</ul>
            <a class="gh-all" href="https://github.com/${USER}" target="_blank" rel="noopener">See everything on GitHub →</a>`;
        box.hidden = false;
    };

    try {
        const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
        if (cached && Date.now() - cached.at < CACHE_MS) { render(cached.data); return; }
    } catch (e) {}

    const get = (url) => fetch(url, { headers: { Accept: 'application/vnd.github+json' } }).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
    });

    Promise.all([
        get(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=12`),
        get(`https://api.github.com/users/${USER}`)
    ]).then(([repos, user]) => {
        const data = {
            repos: repos.map((r) => ({ name: r.name, description: r.description, html_url: r.html_url, language: r.language, pushed_at: r.pushed_at, fork: r.fork, archived: r.archived })),
            total: user.public_repos
        };
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch (e) {}
        render(data);
    }).catch(() => {});
})();
