const EXTERNAL_URL_PATTERN = /^(https?:)?\/\//i;

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeRegex(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#96;");
}

export function isExternalUrl(url) {
  return EXTERNAL_URL_PATTERN.test(String(url ?? ""));
}

// Pages on this domain (the Research notes, the blog, course sites) are part of the site.
const OWN_SITE_PATTERN = /^https?:\/\/(www\.)?debasishpattanayak\.com(\/|$)/i;

export function isOwnSiteUrl(url) {
  return OWN_SITE_PATTERN.test(String(url ?? ""));
}

export function getLinkAttributes(url) {
  return isExternalUrl(url) ? ' target="_blank" rel="noopener noreferrer"' : "";
}

export function createLinkHtml({
  url,
  label,
  className = "",
  title = "",
  extraAttributes = "",
  sameTab = false,
}) {
  const href = escapeAttribute(url || "#");
  const classes = className ? ` class="${className}"` : "";
  const titleAttribute = title ? ` title="${escapeAttribute(title)}"` : "";
  const otherAttributes = extraAttributes ? ` ${extraAttributes.trim()}` : "";

  return `<a href="${href}"${sameTab ? "" : getLinkAttributes(url)}${classes}${titleAttribute}${otherAttributes}>${escapeHtml(label)}</a>`;
}

export function formatMonthYear(dateString) {
  if (!dateString) return "";

  const [year, month = "1", day = "1"] = String(dateString).split("-");
  const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));

  if (Number.isNaN(parsedDate.getTime())) {
    return String(dateString);
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export function formatDateRange(startDate, endDate) {
  if (!startDate && !endDate) return "";
  if (!startDate) return formatMonthYear(endDate);

  const start = formatMonthYear(startDate);
  const end = endDate ? formatMonthYear(endDate) : "Present";
  return `${start} - ${end}`;
}

export function renderAwardsList(
  awards,
  {
    containerClass = "grid gap-x-10 md:grid-cols-2 list-none p-0 m-0",
    itemClass = "",
  } = {}
) {
  if (!Array.isArray(awards) || awards.length === 0) {
    return `
      <p class="text-sm text-gray-500 dark:text-gray-400 italic">
        No awards listed.
      </p>
    `;
  }

  return `
    <ul class="${containerClass}">
      ${awards
        .map(
          (award) => `
            <li class="flex items-start gap-3 border-b border-gray-200 dark:border-gray-700 py-3 ${itemClass}">
              <span class="mt-[0.2rem] text-amber-600 dark:text-amber-400" aria-hidden="true">★</span>
              <p class="min-w-0 text-[0.95rem] leading-6 text-gray-800 dark:text-gray-100">
                ${escapeHtml(award)}
              </p>
            </li>
          `
        )
        .join("")}
    </ul>
  `;
}

export function renderGrantsList(
  grants,
  {
    containerClass = "grid gap-x-10 md:grid-cols-2 list-none p-0 m-0",
    itemClass = "",
  } = {}
) {
  if (!Array.isArray(grants) || grants.length === 0) {
    return `
      <p class="text-sm text-gray-500 dark:text-gray-400 italic">
        No grants listed.
      </p>
    `;
  }

  return `
    <ul class="${containerClass}">
      ${grants
        .map(
          (grant) => `
            <li class="border-b border-gray-200 dark:border-gray-700 py-3 ${itemClass}">
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
                ${escapeHtml(
                  [grant.funding_agency, grant.year].filter(Boolean).join(" · ") || "Grant"
                )}
              </p>
              ${
                grant.project_title
                  ? `<p class="mt-1 text-base font-bold leading-snug text-gray-900 dark:text-white">${
                      grant.url
                        ? createLinkHtml({
                            url: grant.url,
                            label: grant.project_title,
                            className:
                              "underline decoration-gray-300 dark:decoration-gray-600 underline-offset-4 hover:decoration-current",
                          })
                        : escapeHtml(grant.project_title)
                    }</p>`
                  : ""
              }
              <p class="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300">
                ${escapeHtml(grant.title || "")}
              </p>
            </li>
          `
        )
        .join("")}
    </ul>
  `;
}

export function linkifyBiographyHtml(
  bioData,
  className = "text-blue-600 dark:text-blue-400 hover:underline transition-colors duration-200"
) {
  if (
    !bioData ||
    !bioData.urls ||
    !bioData.short_bio ||
    !bioData.short_bio[0]
  ) {
    return "";
  }

  let bioText = bioData.short_bio[0];
  const entries = Object.entries(bioData.urls).sort(
    ([nameA], [nameB]) => nameB.length - nameA.length
  );

  entries.forEach(([name], index) => {
    bioText = bioText.replace(
      new RegExp(escapeRegex(name), "g"),
      `__BIO_LINK_${index}__`
    );
  });

  entries.forEach(([name, url], index) => {
    bioText = bioText.replaceAll(
      `__BIO_LINK_${index}__`,
      createLinkHtml({
        url,
        label: name,
        className,
      })
    );
  });

  return bioText;
}

export function setupDarkMode(toggleId = "darkModeToggle") {
  const htmlElement = document.documentElement;
  const darkModeToggle = document.getElementById(toggleId);
  // An explicit choice wins; otherwise follow the system colour scheme.
  const stored = localStorage.getItem("darkMode");
  let darkMode =
    stored === null
      ? Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches)
      : stored === "true";

  htmlElement.classList.toggle("dark", darkMode);

  if (!darkModeToggle) {
    return darkMode;
  }

  darkModeToggle.setAttribute("aria-pressed", String(darkMode));

  darkModeToggle.addEventListener("click", () => {
    darkMode = !darkMode;
    htmlElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode.toString());
    darkModeToggle.setAttribute("aria-pressed", String(darkMode));
  });

  return darkMode;
}

export function setupGoToTopButton(buttonId = "goToTop") {
  const goToTopButton = document.getElementById(buttonId);

  if (!goToTopButton) {
    return;
  }

  window.addEventListener("scroll", () => {
    goToTopButton.classList.toggle(
      "hidden",
      window.pageYOffset <= window.innerHeight
    );
  });

  goToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

const NAV_LINK_CLASS = "nav-link";

const NAV_LINK_ACTIVE_CLASS = "nav-link-active";

export function getContactInfo(data) {
  const about = data?.about_me || {};
  const contact = about.contact || {};
  return {
    email: contact.email || about.email || "",
    office: contact.office || about.department?.office || "",
    department: contact.department || about.department?.name || "",
    institution:
      contact.institution || about.current_institution?.name || "",
  };
}

export function renderOutreachCredit(item, className = "") {
  const link = (person) =>
    createLinkHtml({
      url: person.url,
      label: person.name,
      className: "text-blue-600 dark:text-blue-400 hover:underline",
    });

  const parts = [];
  if (item.founder) parts.push(`Started by ${link(item.founder)}.`);
  if (item.collaborators?.length) {
    parts.push(`Coordinated with ${item.collaborators.map(link).join(", ")}.`);
  }

  return parts.length ? `<p class="${className}">${parts.join(" ")}</p>` : "";
}

// ponytail: pages that build their sections after fetch miss the browser's
// own hash scroll — re-run it once the markup exists.
export function scrollToHash() {
  if (!location.hash) return;
  const target = document.getElementById(
    decodeURIComponent(location.hash.slice(1))
  );
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}

// "Last updated" stamp. The build (gen-version.mjs) writes the time into
// <meta name="last-updated">; visitors see it relative ("3 days ago"), worked out
// in their browser so it stays right while the page is cached. Pre-rendered HTML
// (no JavaScript) carries the plain date, which is also the hover title.
export function formatLastUpdatedDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function formatTimeAgo(iso, now = Date.now()) {
  const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (seconds < 60) return "just now";
  if (seconds < 3600) return rtf.format(-Math.floor(seconds / 60), "minute");
  if (seconds < 86400) return rtf.format(-Math.floor(seconds / 3600), "hour");
  return rtf.format(-Math.floor(seconds / 86400), "day");
}

export function lastUpdatedTimeHtml(iso, { relative = !globalThis.window?.__PRERENDER__ } = {}) {
  const date = formatLastUpdatedDate(iso);
  if (date === "Invalid Date") return "";
  const text = relative ? formatTimeAgo(iso) : date;
  return `<time data-last-updated="" datetime="${escapeAttribute(iso)}" title="${escapeAttribute(
    date
  )}">${escapeHtml(text)}</time>`;
}

export function renderSiteFooter(data, containerId = "site_footer") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const about = data?.about_me || {};
  const contact = getContactInfo(data);
  const name = about.name || "Debasish Pattanayak";
  const email = contact.email;
  const office = contact.office;
  const institution = contact.institution;
  const department = contact.department;
  const lastUpdated = document
    .querySelector('meta[name="last-updated"]')
    ?.getAttribute("content");

  const socialLinks = [
    { href: about.google_scholar, label: "Google Scholar" },
    { href: about.orcid, label: "ORCID" },
    { href: about.dblp, label: "DBLP" },
    { href: about.github, label: "GitHub" },
    { href: about.linkedin, label: "LinkedIn" },
    { href: about.x, label: "X" },
  ].filter((link) => link.href);

  container.innerHTML = `
    <div class="mx-auto w-full max-w-screen-xl px-4 sm:px-6 lg:px-8 py-12">
      <div class="grid gap-8 md:grid-cols-3">
        <div>
          <h2 class="font-display text-xl font-semibold text-white">${escapeHtml(name)}</h2>
          <p class="mt-2 text-sm text-blue-100">
            ${escapeHtml(about.position || "Assistant Professor")}${
              department ? `, ${escapeHtml(department)}` : ""
            }
          </p>
          ${
            institution
              ? `<p class="mt-1 text-sm text-blue-100">${escapeHtml(
                  institution
                )}</p>`
              : ""
          }
        </div>
        <div>
          <h3 class="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Contact</h3>
          <ul class="mt-3 space-y-2 text-sm text-blue-50">
            ${
              email
                ? `<li><a class="hover:text-white hover:underline underline-offset-4" href="mailto:${escapeAttribute(
                    email
                  )}">${escapeHtml(email)}</a></li>`
                : ""
            }
            ${office ? `<li>${escapeHtml(office)}</li>` : ""}
            <li>
              <a class="hover:text-white hover:underline underline-offset-4" href="cv.html">Curriculum Vitae</a>
              ·
              <a class="hover:text-white hover:underline underline-offset-4" href="for_students.html">For Students</a>
            </li>
          </ul>
        </div>
        <div>
          <h3 class="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Links</h3>
          <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-blue-50">
            ${socialLinks
              .map(
                (link) => `
                  <li>${createLinkHtml({
                    url: link.href,
                    label: link.label,
                    className: "hover:text-white hover:underline underline-offset-4",
                  })}</li>
                `
              )
              .join("")}
            <li><a class="hover:text-white hover:underline underline-offset-4" href="publications.html">Publications</a></li>
            <li><a class="hover:text-white hover:underline underline-offset-4" href="teaching.html">Teaching</a></li>
            <li><a class="hover:text-white hover:underline underline-offset-4" href="talks.html">Talks</a></li>
            <li><a class="hover:text-white hover:underline underline-offset-4" href="timeline.html">Timeline</a></li>
            ${(data?.community_services?.social || [])
              .map(
                (item) => `
                  <li>${createLinkHtml({
                    url: item.url,
                    label: item.title,
                    className: "hover:text-white hover:underline underline-offset-4",
                  })}</li>
                `
              )
              .join("")}
            ${
              about.blog?.url
                ? `<li>${createLinkHtml({
                    url: about.blog.url,
                    label: about.blog.label || "Blog",
                    title: about.blog.title || "",
                    className: "hover:text-white hover:underline underline-offset-4",
                  })}</li>`
                : ""
            }
            ${
              about.research?.url
                ? `<li>${createLinkHtml({
                    url: about.research.url,
                    label: about.research.label || "Research",
                    title: about.research.title || "",
                    className: "hover:text-white hover:underline underline-offset-4",
                  })}</li>`
                : ""
            }
            ${
              about.mobility_matters?.url
                ? `<li>${createLinkHtml({
                    url: about.mobility_matters.url,
                    label: about.mobility_matters.label || "Mobility Matters",
                    title: about.mobility_matters.title || "",
                    className: "hover:underline",
                  })}</li>`
                : ""
            }
            ${
              about.whiteboard?.url
                ? `<li>${createLinkHtml({
                    url: about.whiteboard.url,
                    label: about.whiteboard.label || "Whiteboard",
                    className: "hover:text-white hover:underline underline-offset-4",
                  })}</li>`
                : ""
            }
          </ul>
        </div>
      </div>
      <p class="mt-8 border-t border-white/20 pt-4 text-xs text-blue-100/80">
        © ${new Date().getFullYear()} ${escapeHtml(name)}. Academic homepage.${
          lastUpdated ? ` Last updated ${lastUpdatedTimeHtml(lastUpdated)}.` : ""
        }
      </p>
    </div>
  `;
}

export function publicationKey(titleOrPub, year, type) {
  let title = titleOrPub;
  let y = year;
  let t = type;

  if (titleOrPub && typeof titleOrPub === "object") {
    title = titleOrPub.title;
    y = titleOrPub.year;
    t = titleOrPub.type;
  }

  const base = String(title || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);

  const suffix = [y, t].filter((part) => part !== undefined && part !== null && part !== "").join("-");
  return suffix ? `${base}--${suffix}` : base;
}

// Brief announcements and posters are previews of a fuller paper, so a
// stack is headed by the latest full journal or conference version.
function publicationStackRank(pub) {
  const isBA = /^BA:/i.test(pub.title || "");
  const isFull = !isBA && (pub.type === "journal" || pub.type === "conference");
  return [
    isFull ? 0 : 1,
    -(Number(pub.year) || 0),
    -(Date.parse(pub.published_date || "") || 0),
    pub.type === "journal" ? 0 : 1,
  ];
}

function compareStackRank(a, b) {
  const ra = publicationStackRank(a);
  const rb = publicationStackRank(b);
  for (let i = 0; i < ra.length; i += 1) {
    if (ra[i] !== rb[i]) return ra[i] - rb[i];
  }
  return 0;
}

// Groups versions of the same work (linked through see_also, in either
// direction) into stacks. Returns a Map from every publication key to its
// stack: { head, others } with `others` newest first.
export function buildPublicationStacks(publications = []) {
  const byKey = new Map(publications.map((pub) => [publicationKey(pub), pub]));
  const neighbours = new Map([...byKey.keys()].map((key) => [key, new Set()]));
  byKey.forEach((pub, key) => {
    (pub.see_also || []).forEach((target) => {
      if (!byKey.has(target)) return;
      neighbours.get(key).add(target);
      neighbours.get(target).add(key);
    });
  });

  const stacks = new Map();
  byKey.forEach((_, start) => {
    if (stacks.has(start)) return;
    const members = [];
    const queue = [start];
    const seen = new Set(queue);
    while (queue.length) {
      const key = queue.shift();
      members.push(byKey.get(key));
      neighbours.get(key).forEach((next) => {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      });
    }
    const [head, ...others] = members.sort(compareStackRank);
    const stack = { head, others };
    members.forEach((pub) => stacks.set(publicationKey(pub), stack));
  });
  return stacks;
}

export function getPublicationDeepLink(titleOrPub) {
  const key = publicationKey(titleOrPub);
  return key ? `publications.html?pub=${encodeURIComponent(key)}` : "publications.html";
}

export function getStudentCounts(students = {}) {
  const phdOngoing = students.phd_ongoing?.length || 0;
  const mtechOngoing = students.mtech_ongoing?.length || 0;
  const bscHonors = students.bsc_honors?.length || 0;
  const completed = students.completed?.length || 0;
  const current = phdOngoing + mtechOngoing;
  const former = bscHonors + completed;
  return {
    phdOngoing,
    mtechOngoing,
    bscHonors,
    completed,
    current,
    former,
    total: current + former,
  };
}

function formatStudentMetaLines(student) {
  const lines = [];
  const topBits = [
    student.degree,
    student.institution,
    student.status,
    student.joined ? `Joined ${student.joined}` : "",
  ].filter(Boolean);
  if (topBits.length) lines.push(topBits.join(" · "));
  if (student.project) lines.push(`Project: ${student.project}`);
  if (student.co_supervisor) {
    lines.push(`Co-supervised with ${student.co_supervisor}`);
  }
  return lines;
}

export function renderStudentsSectionHtml(students = {}) {
  const phd = students.phd_ongoing || [];
  const mtech = students.mtech_ongoing || [];
  const bscHonors = students.bsc_honors || [];
  const completed = students.completed || [];

  const renderGroup = (title, items, badgeClass, showEmpty = false) => {
    if (!showEmpty && items.length === 0) return "";

    return `
    <div class="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-md p-5">
      <div class="flex items-center justify-between gap-3 mb-4">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">${escapeHtml(
          title
        )}</h3>
        <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}">
          ${items.length}
        </span>
      </div>
      ${
        items.length === 0
          ? `<p class="text-sm text-gray-500 dark:text-gray-400 italic">None listed.</p>`
          : `<ul class="space-y-3">
              ${items
                .map((student) => {
                  const meta = formatStudentMetaLines(student);
                  return `
                    <li class="flex items-start gap-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/40 px-3 py-3">
                      <span class="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500"></span>
                      <div>
                        <p class="font-semibold text-gray-900 dark:text-white">${escapeHtml(
                          student.name || ""
                        )}</p>
                        ${meta
                          .map(
                            (line) =>
                              `<p class="mt-0.5 text-sm text-gray-600 dark:text-gray-400">${escapeHtml(
                                line
                              )}</p>`
                          )
                          .join("")}
                      </div>
                    </li>
                  `;
                })
                .join("")}
            </ul>`
      }
    </div>
  `;
  };

  return `
    <div class="grid gap-4 md:grid-cols-2">
      ${renderGroup(
        "Ph.D. Supervision (Ongoing)",
        phd,
        "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
        true
      )}
      ${renderGroup(
        "M.Tech. Supervision (Ongoing)",
        mtech,
        "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200",
        true
      )}
      ${renderGroup(
        "B.Sc. Honors (University of Ottawa)",
        bscHonors,
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200"
      )}
      ${renderGroup(
        "Completed",
        completed,
        "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
      )}
    </div>
  `;
}

function buildSearchIndex(data) {
  const items = [];

  (data.publications || []).forEach((pub) => {
    items.push({
      type: "Publication",
      title: pub.title || "",
      subtitle: [
        pub.journal?.short || pub.conference?.short || pub.booktitle || "",
        pub.year || "",
      ]
        .filter(Boolean)
        .join(" · "),
      href: getPublicationDeepLink(pub),
      haystack: [
        pub.title,
        ...(pub.authors || []),
        ...(pub.keywords || []),
        pub.journal?.full,
        pub.journal?.short,
        pub.conference?.full,
        pub.conference?.short,
        pub.year,
        pub.type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (data.talks || []).forEach((talk) => {
    items.push({
      type: "Talk",
      title: talk.title || "",
      subtitle: [talk.event, talk.Place, talk.date].filter(Boolean).join(" · "),
      href: "talks.html",
      haystack: [talk.title, talk.event, talk.Place, talk.date]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (data.news || []).forEach((item) => {
    items.push({
      type: "News",
      title: item.title || "",
      subtitle: item.date || "",
      href: item.url || "index.html#news",
      haystack: [item.title, item.date].filter(Boolean).join(" ").toLowerCase(),
    });
  });

  [...(data.current_teaching || []), ...(data.teaching || [])].forEach(
    (course) => {
      const title = course.title || course.course || "";
      items.push({
        type: "Teaching",
        title,
        subtitle: [course.session || course.duration, course.institution]
          .filter(Boolean)
          .join(" · "),
        href: course.url || "teaching.html",
        haystack: [
          title,
          course.session,
          course.duration,
          course.institution,
          course.year,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase(),
      });
    }
  );

  (data.research_themes || []).forEach((theme) => {
    items.push({
      type: "Research",
      title: theme.title || "",
      subtitle: theme.description || "",
      href: "index.html#research",
      haystack: [theme.title, theme.description, ...(theme.selected_papers || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (data.students?.phd_ongoing || []).forEach((student) => {
    items.push({
      type: "Student",
      title: student.name || "",
      subtitle: `Ph.D. · joined ${student.joined || ""}`.trim(),
      href: "for_students.html#students",
      haystack: [student.name, "phd", "ph.d.", student.joined]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (data.students?.mtech_ongoing || []).forEach((student) => {
    items.push({
      type: "Student",
      title: student.name || "",
      subtitle: `M.Tech. · joined ${student.joined || ""}`.trim(),
      href: "for_students.html#students",
      haystack: [student.name, "mtech", "m.tech.", student.joined]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  (data.students?.bsc_honors || []).forEach((student) => {
    items.push({
      type: "Student",
      title: student.name || "",
      subtitle: [
        student.degree || "B.Sc. Honors",
        student.institution,
        student.project,
      ]
        .filter(Boolean)
        .join(" · "),
      href: "for_students.html#students",
      haystack: [
        student.name,
        "b.sc.",
        "bsc",
        "honors",
        "ottawa",
        student.degree,
        student.institution,
        student.project,
        student.co_supervisor,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    });
  });

  return items;
}

export function setupSiteSearch(data, options = {}) {
  const {
    inputId = "site_search_input",
    resultsId = "site_search_results",
    formId = "site_search_form",
  } = options;

  const input = document.getElementById(inputId);
  const results = document.getElementById(resultsId);
  const form = document.getElementById(formId);
  if (!input || !results) return;

  const index = buildSearchIndex(data);

  const hideResults = () => {
    results.classList.add("hidden");
    results.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
  };

  const showResults = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) {
      hideResults();
      return;
    }

    const matches = index
      .filter((item) => item.haystack.includes(q) || item.title.toLowerCase().includes(q))
      .slice(0, 10);

    if (matches.length === 0) {
      results.innerHTML = `
        <div class="px-3 py-3 text-sm text-gray-500 dark:text-gray-400">
          No matches for “${escapeHtml(query.trim())}”.
        </div>
      `;
      results.classList.remove("hidden");
      input.setAttribute("aria-expanded", "true");
      return;
    }

    results.innerHTML = matches
      .map(
        (item) => `
          <a href="${escapeAttribute(item.href)}"
             class="block px-3 py-2 hover:bg-blue-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0">
            <span class="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
              ${escapeHtml(item.type)}
            </span>
            <span class="mt-1 block text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
              ${escapeHtml(item.title)}
            </span>
            ${
              item.subtitle
                ? `<span class="mt-0.5 block text-xs text-gray-500 dark:text-gray-400 line-clamp-1">${escapeHtml(
                    item.subtitle
                  )}</span>`
                : ""
            }
          </a>
        `
      )
      .join("");
    results.classList.remove("hidden");
    input.setAttribute("aria-expanded", "true");
  };

  input.addEventListener("input", () => showResults(input.value));
  input.addEventListener("focus", () => showResults(input.value));
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      hideResults();
      input.blur();
    }
  });

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      showResults(input.value);
    });
  }

  document.addEventListener("click", (event) => {
    if (
      !results.contains(event.target) &&
      event.target !== input &&
      !form?.contains(event.target)
    ) {
      hideResults();
    }
  });
}

export function appendNavLinks(navbar, links, className = NAV_LINK_CLASS) {
  if (!navbar) return;

  links.forEach((link) => {
    const li = document.createElement("li");
    li.className = "flex shrink-0 items-center";
    li.innerHTML = createLinkHtml({
      url: link.href,
      label: link.label,
      title: link.title || "",
      className: link.active ? NAV_LINK_ACTIVE_CLASS : className,
      extraAttributes: link.active ? 'aria-current="page"' : "",
      sameTab: isOwnSiteUrl(link.href),
    });
    navbar.appendChild(li);
  });
}

const PAGE_HREFS = {
  home: "index.html",
  publications: "publications.html",
  teaching: "teaching.html",
  talks: "talks.html",
  timeline: "timeline.html",
  "for-students": "for_students.html",
  simulators: "simulators.html",
  cv: "cv.html",
};

export function setupPrimaryNav(data = {}, extraLinks = []) {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  const activeHref = PAGE_HREFS[document.body.dataset.page] || "";
  navbar.innerHTML = "";
  navbar.className =
    "flex min-w-0 flex-1 gap-0.5 overflow-x-auto whitespace-nowrap nav-scroll -ml-2.5";
  appendNavLinks(
    navbar,
    [...getPrimarySiteLinks(data), ...extraLinks].map((link) => ({
      ...link,
      active: link.href === activeHref,
    }))
  );
}

export function renderSimulatorCardsHtml(simulators = []) {
  return simulators
    .map((item) => {
      const primaryLink = createLinkHtml({
        url: item.url,
        label: item.name,
        className:
          "text-lg font-bold text-gray-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-150",
      });
      const sourceLink = item.source_url
        ? createLinkHtml({
            url: item.source_url,
            label: "Source code",
            className:
              "text-sm text-blue-600 dark:text-blue-400 hover:underline transition-colors duration-200",
          })
        : "";

      return `
        <article class="surface-card-hover h-full p-4">
          <p>${primaryLink}</p>
          <p class="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">${escapeHtml(
            item.description || "Interactive resource"
          )}</p>
          ${sourceLink ? `<p class="mt-3">${sourceLink}</p>` : ""}
        </article>
      `;
    })
    .join("");
}

export function getPrimarySiteLinks(data = {}) {
  const about = data.about_me || {};
  // Research and output first, then the pages for students, then the blog and the CV.
  const links = [{ href: "index.html", label: "Home" }];

  if (about.research?.url) {
    links.push({ href: about.research.url, label: about.research.label || "Research", title: about.research.title || "" });
  }
  links.push(
    { href: "publications.html", label: "Publications" },
    { href: "talks.html", label: "Talks" },
    { href: "simulators.html", label: "Simulators" },
    { href: "teaching.html", label: "Teaching" }
  );

  const cs103 = [...(data.current_teaching || []), ...(data.teaching || [])].find(
    (course) => /CS103/i.test(course.title || course.course || "")
  );
  if (cs103?.url) links.push({ href: cs103.url, label: "CS103" });

  const cs454 = [...(data.current_teaching || []), ...(data.teaching || [])].find(
    (course) => /CS454/i.test(course.title || course.course || "")
  );
  if (cs454?.url) links.push({ href: cs454.url, label: "CS454" });

  links.push({ href: "for_students.html", label: "For Students" });

  if (about.blog?.url) {
    links.push({ href: about.blog.url, label: about.blog.label || "Blog", title: about.blog.title || "" });
  }
  if (about.cv?.url) {
    links.push({ href: about.cv.url, label: "CV" });
  }

  return links;
}

export function renderProfileHeader(aboutMe, options = {}) {
  if (!aboutMe) return;

  const {
    department = aboutMe.department,
    nameId = "name",
    nameOdiaId = "name_odia",
    positionId = "position",
    linksId = "links",
    pictureId = "picture",
    officeId = "office",
    headerAddressContainerId = "header_address_container",
    pictureFallback = "debasish_photo.jpeg",
    linkItemClass =
      "social-link inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-gray-300 dark:border-gray-600 hover:border-gray-900 dark:hover:border-white transition-colors duration-150 overflow-hidden",
    iconImageClass = "h-5 w-5 object-contain",
    pictureClass = "block w-full h-full object-cover object-top",
    positionLinkClass =
      "hover:text-blue-700 dark:hover:text-blue-300 underline decoration-gray-300 dark:decoration-gray-600 underline-offset-4 hover:decoration-current transition-colors",
    stackedPosition = false,
    showOffice = true,
    officeTextClass = "text-sm mt-2 text-gray-600 dark:text-gray-300 lg:hidden leading-relaxed",
  } = options;

  const nameElement = document.getElementById(nameId);
  const nameOdiaElement = document.getElementById(nameOdiaId);
  const positionElement = document.getElementById(positionId);
  const linksElement = document.getElementById(linksId);
  const pictureElement = document.getElementById(pictureId);
  const headerAddressContainer = document.getElementById(
    headerAddressContainerId
  );
  const pictureUrl = aboutMe.picture || pictureFallback;

  if (nameElement) {
    nameElement.textContent = aboutMe.name || "";
  }

  if (nameOdiaElement) {
    nameOdiaElement.textContent = aboutMe.name_odia || "";
  }

  if (positionElement) {
    const institutionName = aboutMe.current_institution?.name || "";
    const institutionUrl = aboutMe.current_institution?.url || "";
    const institutionHtml = institutionName
      ? createLinkHtml({
          url: institutionUrl,
          label: institutionName,
          className: positionLinkClass,
        })
      : "";

    const departmentHtml =
      department?.name && department?.url
        ? createLinkHtml({
            url: department.url,
            label: department.name,
            className: positionLinkClass,
          })
        : escapeHtml(department?.name || "");

    if (stackedPosition) {
      const positionLines = [
        aboutMe.position
          ? `<span class="block text-base font-semibold text-gray-900 dark:text-white">${escapeHtml(
              aboutMe.position
            )}</span>`
          : "",
        departmentHtml
          ? `<span class="mt-1 block text-sm sm:text-[0.95rem] font-normal text-gray-600 dark:text-gray-300 text-balance">${departmentHtml}</span>`
          : "",
        institutionHtml
          ? `<span class="mt-0.5 block text-sm sm:text-[0.95rem] font-normal text-gray-600 dark:text-gray-300 text-balance">${institutionHtml}</span>`
          : "",
      ].filter(Boolean);

      positionElement.innerHTML = positionLines.join("");
      positionElement.classList.add("leading-snug");
    } else if (departmentHtml && institutionHtml) {
      positionElement.innerHTML = `${escapeHtml(
        aboutMe.position || ""
      )} at ${departmentHtml}, ${institutionHtml}`;
    } else if (institutionHtml) {
      positionElement.innerHTML = `${escapeHtml(
        aboutMe.position || ""
      )} at ${institutionHtml}`;
    } else {
      positionElement.textContent = aboutMe.position || "";
    }
  }

  if (showOffice && department?.office && positionElement) {
    const formattedOffice = escapeHtml(department.office).replaceAll(
      ",",
      ",<br>"
    );
    let officeElement = document.getElementById(officeId);

    if (!officeElement) {
      officeElement = document.createElement("p");
      officeElement.id = officeId;
      officeElement.className = officeTextClass;
      positionElement.parentNode.insertBefore(officeElement, linksElement);
    }

    officeElement.innerHTML = formattedOffice;

    if (headerAddressContainer) {
      headerAddressContainer.innerHTML = `
        <p class="eyebrow mb-1.5">Office</p>
        <p class="text-sm leading-6 text-gray-700 dark:text-gray-200">${formattedOffice}</p>
      `;
    }
  } else if (headerAddressContainer) {
    headerAddressContainer.innerHTML = "";
  }

  if (pictureElement) {
    const fullPictureUrl = pictureUrl.replace(/(\.[^./]+)$/, "_full$1");
    // Keep container as the circular frame; only replace the image content.
    pictureElement.innerHTML = `
      <a href="${escapeAttribute(fullPictureUrl)}" target="_blank" rel="noopener">
        <img src="${escapeAttribute(pictureUrl)}" alt="Profile picture" class="${pictureClass}" />
      </a>
    `;
  }

  if (linksElement) {
    const linkIcons = [
      {
        href: aboutMe.dblp,
        src: "assets/icons/dblp.icon.192x192.png",
        title: "DBLP Profile",
      },
      {
        href: aboutMe.google_scholar,
        src: "assets/icons/google_scholar_logo.svg",
        title: "Google Scholar Profile",
      },
      {
        href: aboutMe.orcid,
        src: "assets/icons/orcid_24x24.png",
        title: "ORCID Profile",
      },
      {
        href: aboutMe.x,
        src: "assets/icons/x_favicon.ico",
        title: "X Profile",
      },
      {
        href: aboutMe.github,
        src: "assets/icons/GitHub-Mark.png",
        title: "GitHub Profile",
      },
      {
        href: aboutMe.linkedin,
        src: "assets/icons/linkedin.png",
        title: "LinkedIn Profile",
      },
      {
        href: aboutMe.email || aboutMe.contact?.email ? `mailto:${aboutMe.email || aboutMe.contact.email}` : "",
        svg: '<svg viewBox="0 0 24 24" class="h-5 w-5 text-blue-700" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>',
        title: "Email",
      },
    ];

    linksElement.classList.add(
      "flex",
      "flex-wrap",
      "items-center",
      "gap-2.5"
    );

    linksElement.innerHTML = linkIcons
      .filter((icon) => icon.href)
      .map(
        (icon) => `
          <a href="${escapeAttribute(icon.href)}"${getLinkAttributes(
            icon.href
          )} title="${escapeAttribute(icon.title)}" aria-label="${escapeAttribute(
            icon.title
          )}" class="${linkItemClass}">
            ${
              icon.svg ||
              `<img src="${escapeAttribute(icon.src)}" alt="" class="${iconImageClass}" width="22" height="22" decoding="async" />`
            }
          </a>
        `
      )
      .join("");
  }
}

// Latest posts from the blog's RSS feed (about_me.blog.feed). The feed is
// on another origin locally, so a failed fetch falls back to a plain link.
export async function renderLatestBlogPosts(containerId, blog = {}, limit = 3) {
  const container = document.getElementById(containerId);
  if (!container || !blog.feed) return;

  const fallback = blog.url
    ? `<p class="text-sm text-gray-500 dark:text-gray-400 italic">Read the latest posts on ${createLinkHtml({
        url: blog.url,
        label: blog.title || "the blog",
        className: "text-blue-600 dark:text-blue-400 hover:underline not-italic",
      })}.</p>`
    : "";

  try {
    const response = await fetch(blog.feed);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
    // The feed may still name the blog's old address; point post links at blog.url.
    const feedHome = xml.querySelector("channel > link")?.textContent?.trim() || "";
    const postUrl = (url) =>
      url && feedHome && blog.url && url.startsWith(feedHome) ? blog.url + url.slice(feedHome.length) : url;
    const posts = [...xml.querySelectorAll("item")].slice(0, limit).map((item) => ({
      title: item.querySelector("title")?.textContent?.trim() || "",
      url: postUrl(item.querySelector("link")?.textContent?.trim()) || blog.url,
      date: item.querySelector("pubDate")?.textContent?.trim() || "",
      description: item.querySelector("description")?.textContent?.trim() || "",
    }));
    if (!posts.length) throw new Error("empty feed");

    container.innerHTML = `
      <ul class="space-y-3">
        ${posts
          .map((post) => {
            const parsed = Date.parse(post.date);
            const date = Number.isNaN(parsed)
              ? ""
              : new Date(parsed).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                });
            return `
              <li class="border-b border-gray-200 dark:border-gray-700 pb-3">
                ${
                  date
                    ? `<p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">${escapeHtml(date)}</p>`
                    : ""
                }
                <p class="mt-1 text-base font-bold leading-snug">${createLinkHtml({
                  url: post.url,
                  label: post.title,
                  className: "text-gray-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-300",
                })}</p>
                ${
                  post.description
                    ? `<p class="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-300 line-clamp-2">${escapeHtml(post.description)}</p>`
                    : ""
                }
              </li>
            `;
          })
          .join("")}
      </ul>
    `;
  } catch (error) {
    console.warn("Blog feed unavailable:", error);
    container.innerHTML = fallback;
  }
}
