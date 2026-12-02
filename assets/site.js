/* =====================================================================
   site.js — turns the data in content.js into the pages.

   You only need to touch this file to change the layout itself.
   Each HTML file tells it what to draw through two attributes on <body>:
     data-page  "home", "publications" or "project"
     data-root  the path from that HTML file back to the top folder
   ===================================================================== */
(() => {
  const body = document.body;
  const root = body.dataset.root || '.';
  const page = body.dataset.page || 'home';

  /* ---------- helpers ---------- */

  const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = text => String(text ?? '').replace(/[&<>"']/g, char => escapes[char]);
  const list = value => [].concat(value || []);

  const isExternal = target => /^https?:\/\//.test(target);
  const resolve = target =>
    isExternal(target) || /^(mailto:|#)/.test(target) ? target : `${root}/${target}`;
  const asset = path => `${root}/assets/${path}`;

  // Links to other sites open in a new tab; links within the site do not.
  const anchor = (target, html, attrs = '') => {
    const newTab = isExternal(target) ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${esc(resolve(target))}"${attrs ? ` ${attrs}` : ''}${newTab}>${html}</a>`;
  };

  /* ---------- small line icons ---------- */

  const iconShapes = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/>',
    external: '<path d="M7 17 17 7"/><path d="M8.5 7H17v8.5"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    file: '<path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7z"/><path d="M14 3v4h4"/>',
    code: '<path d="m8.5 8-4 4 4 4"/><path d="m15.5 8 4 4-4 4"/>',
  };
  const icon = name =>
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconShapes[name]}</svg>`;

  // Picks the icon for a publication button from its label.
  const iconFor = label =>
    /code|github/i.test(label) ? 'code' : /pdf|paper|arxiv|doi/i.test(label) ? 'file' : 'external';

  /* ---------- building blocks ---------- */

  // A pill button. Without an address it is shown greyed out, e.g. "Code (soon)".
  const button = (label, target, primary = false) =>
    target
      ? anchor(
          target,
          `${icon(iconFor(label))}<span>${esc(label)}</span>`,
          `class="button${primary ? ' is-primary' : ''}"`
        )
      : `<span class="button is-pending">${esc(label)}</span>`;

  // A section with its heading in the left column and its content on the right.
  const section = (heading, content, extra = '') => `
    <section class="section">
      <div class="section-label">${heading}${extra}</div>
      <div class="section-body">${content}</div>
    </section>`;

  // A figure on a project page. Clicking it opens the image at full size in a new tab.
  const figureImage = (path, alt, { cls = '', width = 0, lazy = true } = {}) => `
    <a class="figure-link" href="${esc(asset(path))}" target="_blank" rel="noopener" title="Open the figure at full size">
      <img${cls ? ` class="${cls}"` : ''} src="${esc(asset(path))}" alt="${esc(alt)}"${
        width ? ` style="width: ${Number(width)}px"` : ''
      }${lazy ? ' loading="lazy"' : ''}>
    </a>`;

  // A video on a project page. Until the visitor presses play, the browser fetches
  // only the poster image and the video's length, not the video itself.
  const videoPlayer = part => `
    <video controls playsinline preload="metadata"${
      part.poster ? ` poster="${esc(asset(part.poster))}"` : ''
    }${part.alt ? ` aria-label="${esc(part.alt)}"` : ''}>
      <source src="${esc(asset(part.video))}">
      ${part.captions ? `<track kind="captions" srclang="en" label="English" src="${esc(asset(part.captions))}">` : ''}
      <a href="${esc(asset(part.video))}">Download the video</a>
    </video>`;

  // A results table on a project page (see README.md for the fields).
  // Where neighbouring rows start with the same value, that first cell is shown once.
  function resultsTable(table) {
    const rows = list(table.rows);
    const textColumns = table.textColumns || 1;
    const highlight = list(table.highlight);
    const align = index => (index < textColumns ? ' class="text"' : '');

    const groupRow = table.groups
      ? `<tr class="group-row">${table.groups
          .map(([label, span]) => `<th colspan="${Number(span) || 1}"${label ? ' scope="colgroup"' : ''}>${label}</th>`)
          .join('')}</tr>`
      : '';
    const headRow = `<tr>${list(table.head)
      .map((label, index) => `<th scope="col"${align(index)}>${label}</th>`)
      .join('')}</tr>`;

    const body = rows
      .map((row, index) => {
        const startsGroup = index === 0 || rows[index - 1][0] !== row[0];
        let firstCell = '';
        if (startsGroup) {
          let span = 1;
          while (rows[index + span] && rows[index + span][0] === row[0]) span += 1;
          firstCell = `<th class="text" scope="${span > 1 ? 'rowgroup' : 'row'}"${span > 1 ? ` rowspan="${span}"` : ''}>${row[0]}</th>`;
        }
        const classes = [
          startsGroup ? 'group-start' : '',
          highlight.some(text => String(row[0]).includes(text)) ? 'ours' : '',
        ]
          .filter(Boolean)
          .join(' ');
        const cells = row
          .slice(1)
          .map((cell, cellIndex) => `<td${align(cellIndex + 1)}>${cell}</td>`)
          .join('');
        return `<tr${classes ? ` class="${classes}"` : ''}>${firstCell}${cells}</tr>`;
      })
      .join('');

    return `
      <div class="table-scroll" tabindex="0" role="region" aria-label="${esc(table.label || 'Results table')}">
        <table><thead>${groupRow}${headRow}</thead><tbody>${body}</tbody></table>
      </div>`;
  }

  const projectPath = pub => `projects/${pub.id}/index.html`;

  const highlightName = authors =>
    esc(authors).replace(esc(profile.name), `<strong>${esc(profile.name)}</strong>`);

  /* ---------- one publication card ---------- */

  function publicationCard(pub) {
    const links = list(pub.links);
    const firstLive = links.findIndex(([, target]) => target);
    const main = pub.project ? projectPath(pub) : firstLive >= 0 ? links[firstLive][1] : null;
    const title = main ? anchor(main, esc(pub.title)) : esc(pub.title);

    let thumbnail = '';
    if (pub.image) {
      const image = `<img src="${esc(asset(pub.image))}" alt="" loading="lazy">`;
      // The title already links to the same place, so keyboards and screen readers skip this one.
      thumbnail = main
        ? anchor(main, image, 'class="publication-image" tabindex="-1" aria-hidden="true"')
        : `<div class="publication-image">${image}</div>`;
    }

    // The first button is filled in: the project page if there is one, else the first link.
    const projectButton = pub.project
      ? anchor(projectPath(pub), `${icon('arrow')}<span>Project page</span>`, 'class="button is-primary"')
      : '';
    const linkButtons = links
      .map(([label, target], index) => button(label, target, !pub.project && index === firstLive))
      .join('');

    return `
      <article class="publication${pub.image ? '' : ' no-image'}" id="${esc(pub.id)}">
        ${thumbnail}
        <div>
          <p class="venue">${esc(pub.venue)}</p>
          <h3>${title}</h3>
          <p class="authors">${highlightName(pub.authors)}</p>
          <div class="buttons">${projectButton}${linkButtons}</div>
        </div>
      </article>`;
  }

  /* ---------- pages ---------- */

  function homePage() {
    const contact = [
      profile.email
        ? `<a class="button is-primary" href="mailto:${esc(profile.email)}">${icon('mail')}<span>Email</span></a>`
        : '',
      ...list(profile.links).map(([label, target]) =>
        anchor(target, `<span>${esc(label)}</span>${icon('external')}`, 'class="button"')
      ),
    ].join('');

    const photo = profile.photo
      ? `<div class="portrait-frame">
           <img class="portrait" src="${esc(asset(profile.photo))}" width="260" height="260" alt="Portrait of ${esc(profile.name)}">
         </div>`
      : '';

    const interests = list(profile.interests).length
      ? section(
          '<h2>Research interests</h2>',
          `<ul class="interest-grid">
             ${list(profile.interests).map(interest => `<li>${interest}</li>`).join('')}
           </ul>`
        )
      : '';

    const notice = profile.notice
      ? `<aside class="notice">
           <h2>${esc(profile.notice.title)}</h2>
           ${list(profile.notice.text).map(paragraph => `<p>${paragraph}</p>`).join('')}
         </aside>`
      : '';

    const selected = section(
      '<h2>Selected publications</h2>',
      publications.filter(pub => pub.selected).map(publicationCard).join(''),
      anchor('publications/index.html', `<span>All publications</span>${icon('arrow')}`, 'class="more-link"')
    );

    const talks = list(profile.talks).length
      ? section(
          '<h2>Talks</h2>',
          `<ul class="talk-list">
             ${profile.talks
               .map(([text, target]) =>
                 target
                   ? `<li>${anchor(target, `<span>${esc(text)}</span>${icon('external')}`, 'class="talk"')}</li>`
                   : `<li><div class="talk"><span>${esc(text)}</span></div></li>`
               )
               .join('')}
           </ul>`
        )
      : '';

    return `
      <main id="main" class="wrap">
        <section class="hero${profile.photo ? '' : ' no-photo'}">
          <div class="hero-text">
            <h1>${esc(profile.name)}</h1>
            ${profile.tagline ? `<p class="tagline">${esc(profile.tagline)}</p>` : ''}
            <div class="bio">${list(profile.bio).map(paragraph => `<p>${paragraph}</p>`).join('')}</div>
            <div class="buttons">${contact}</div>
          </div>
          ${photo}
        </section>
        ${interests}
        ${notice}
        ${selected}
        ${talks}
      </main>`;
  }

  function publicationsPage() {
    const years = [...new Set(publications.map(pub => pub.year))].sort((a, b) => b - a);

    return `
      <main id="main" class="wrap">
        <header class="page-head">
          <h1>Publications</h1>
          <p>Papers and preprints, newest first.</p>
        </header>
        ${years
          .map(year =>
            section(
              `<h2 class="year">${year}</h2>`,
              publications.filter(pub => pub.year === year).map(publicationCard).join('')
            )
          )
          .join('')}
      </main>`;
  }

  function projectPage() {
    const id = body.dataset.project || '';
    const pub = publications.find(entry => entry.id === id);

    if (!pub || !pub.project) {
      return `
        <main id="main" class="wrap">
          <header class="page-head">
            <h1>Project not found</h1>
            <p>assets/content.js has no publication with the id “${esc(id)}” and a <code>project</code> entry.</p>
          </header>
        </main>`;
    }

    const project = pub.project;
    const authors = esc(pub.authors).replace(
      esc(profile.name),
      anchor('index.html', esc(profile.name))
    );
    const links = list(pub.links);
    const firstLive = links.findIndex(([, target]) => target);

    const sections = list(project.sections)
      .map(part => {
        // Sections with a table, or marked wide: true, use the full page width.
        const wide = part.wide || part.table;
        return `
          <section class="project-section">
            <div class="wrap${wide ? '' : ' narrow'}">
              <h2>${esc(part.heading)}</h2>
              ${list(part.text).map(paragraph => `<p>${paragraph}</p>`).join('')}
              ${part.video ? `<figure>${videoPlayer(part)}</figure>` : ''}
              ${part.image ? `<figure>${figureImage(part.image, part.alt, { width: part.width })}</figure>` : ''}
              ${part.table ? resultsTable(part.table) : ''}
              ${list(part.caption).map(line => `<p class="caption">${line}</p>`).join('')}
            </div>
          </section>`;
      })
      .join('');

    const citation = project.bibtex
      ? `<section class="project-section">
           <div class="wrap narrow">
             <div class="bibtex-head">
               <h2>BibTeX</h2>
               <button class="button copy" id="copy-bibtex" type="button">Copy</button>
             </div>
             <pre><code id="bibtex">${esc(project.bibtex)}</code></pre>
             <p class="status" id="copy-status" role="status" aria-live="polite"></p>
           </div>
         </section>`
      : '';

    return `
      <main id="main">
        <div class="wrap">
          <header class="project-hero">
            <h1>${esc(project.name || pub.title)}</h1>
            ${project.subtitle ? `<p class="project-subtitle">${esc(project.subtitle)}</p>` : ''}
            <p class="venue">${esc(pub.venue)}</p>
            <p class="project-authors">${authors}</p>
            ${project.affiliation ? `<p class="project-affiliation">${esc(project.affiliation)}</p>` : ''}
            <div class="buttons">
              ${links.map(([label, target], index) => button(label, target, index === firstLive)).join('')}
            </div>
            ${
              project.teaser
                ? figureImage(project.teaser, project.teaserAlt, {
                    cls: 'teaser',
                    width: project.teaserWidth,
                    lazy: false,
                  })
                : ''
            }
          </header>
        </div>
        ${sections}
        ${citation}
      </main>`;
  }

  /* ---------- shared header and footer ---------- */

  const pages = { home: homePage, publications: publicationsPage, project: projectPage };
  const current = key => (page === key ? ' aria-current="page"' : '');

  document.getElementById('site').innerHTML = `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
      <nav class="wrap nav" aria-label="Main navigation">
        <a class="brand" href="${root}/index.html">${esc(profile.name)}</a>
        <div class="nav-links">
          <a href="${root}/index.html"${current('home')}>About</a>
          <a href="${root}/publications/index.html"${current('publications')}>Publications</a>
        </div>
      </nav>
    </header>
    ${(pages[page] || homePage)()}
    <footer class="site-footer">
      <div class="wrap footer-inner">
        <span>
          <span class="footer-name">${esc(profile.name)}</span>
          ${esc(profile.affiliation)}${profile.room ? ` · Room ${esc(profile.room)}` : ''}
        </span>
        ${profile.email ? `<a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>` : ''}
      </div>
    </footer>`;

  /* ---------- header: frosted glass once the page is scrolled ---------- */

  const header = document.querySelector('.site-header');
  if (header) {
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- sections fade in as they scroll into view ---------- */

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px' }
    );
    document.querySelectorAll('.section, .notice, .project-section').forEach(element => {
      element.classList.add('reveal');
      observer.observe(element);
    });
  }

  /* ---------- "Copy" button on project pages ---------- */

  const copyButton = document.getElementById('copy-bibtex');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const code = document.getElementById('bibtex');
      const status = document.getElementById('copy-status');
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Copied.';
      } catch {
        // Some browsers block clipboard access; select the text so it can be copied by hand.
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Selected. Press Ctrl+C or Cmd+C to copy.';
      }
    });
  }
})();
