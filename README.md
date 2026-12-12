## Portfolio Walkthrough

**Question 1 — Visitor Task and Design Decisions**

Expected Experience Level: Junior front-end developer (0–1 year) — explain how your code works and show how you verified it.

Who is your site for, and what is one task a visitor comes to do?
- My site is for hiring managers
- One task a visitor comes to do is to check my home page and projects page
Starting at your deployed homepage, which links and controls would the visitor use?
- The dark and light theme toggle button
- The project links under the Featured Projects section
Why did you place the Web Component where you did? How does it help with that task?
- I placed the web component for my individual projects at the home page and the projects page because that is where people would expect to encounter them. It also makes the project details very easy to access. It helps with the task because it gets the visitor to the main content of the site sooner.
Which files define the shared layout, page content, and component?
- layout.njk, footer.njk, aand nav.njk define the shared layout
- index.njk, about.njk, contact.njk, and projects.njk define the page content
- The .md files in the src/projects/ folder define the component
What does the generator produce at build time? What happens in the browser when the visitor uses the component?
*What generator produces at build time: *
- Produces rendered HTML pages
- Collection index and detail pages
- Copied static assets and scripts

*What happens in browser when component is used: *
- Browser parses the static HTML page first, so navigation, project content, and any fallback markup inside or around the custom element are immediately available
- Theme preferences are restored
- JavaScript updates the component's state/attribute and sends an asynchronous fetch() request without reloading the page

**Question 2 — Testing and Failure Recovery**
- **When the request succeeded:** On the deployed site, src/github-release-card.js verified response.ok, parsed the JSON response, cleared loading status, and safely updated the DOM with text/elements while respecting any saved display preference.
- **When the request was blocked:** Blocking the GitHub release endpoint in DevTools triggered the !response.ok or network error path, clearing stale content, re-enabling the retry control, and displaying a clear error message inside an accessible status region.
- **When unblocked and retried:** Unblocking the endpoint and activating the retry button via mouse or keyboard re-ran the fetch without a page reload and rendered the successful release data.
- **With JavaScript disabled:** Visitors could still read static project details, the <noscript> message, and the fallback link inside <github-release-card> in src/_includes/project-detail.njk, and navigate across pages via standard links in nav.njk, footer.njk, and projects.njk.

**Question 3A — Technical Explanation**
- When the HTML is generated: Detail pages under src/projects/ are generated at build time by Eleventy (npx @11ty/eleventy) using src/_includes/project-detail.njk and src/_includes/layout.njk to output static HTML files in _site/projects/<slug>/index.html.
- What a visitor can read before JavaScript runs: Before JavaScript executes, visitors can read the shared navigation and footer, the project title, summary, and stack, the full rendered Markdown body ({{ content | safe }}), the link back to /projects/, and the fallback/noscript release markup.
- Verification: Inspecting a detail page with JavaScript disabled in the browser or viewing the built _site/projects/<slug>/index.html file confirms the full article content and links are already present on initial load.

**Question 4B — Respond to a Changed Requirement**
- Design decision: Make adding Markdown project entries straightforward for a teammate while catching missing required front matter at build time so incomplete cards or detail pages never ship.
- Technical approach: Provide a src/projects/_TEMPLATE.md starter file and add a build-time check in eleventy.config.js that throws a clear error if an entry in collections.projects lacks required fields like title or summary.
- What changes for the visitor and maintainer: Visitors see complete project cards and detail pages, while maintainers get immediate build errors pointing to missing front matter instead of silent rendering gaps.
- Tradeoff: Failing the build on missing front matter prevents broken pages from deploying, at the cost of blocking builds until the author fixes the missing field.
- How to test it: Add a temporary Markdown entry missing summary, run npx @11ty/eleventy to confirm the build fails with the validation error, then add summary and rebuild to verify the index and detail page generate cleanly.