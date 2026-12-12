const STORAGE_KEY = "gh-card-detail-pref";

class GitHubReleaseCard extends HTMLElement {
  static get observedAttributes() {
    return ["repo", "detail"];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._data = null;
  }

  connectedCallback() {
    const savedDetail = localStorage.getItem(STORAGE_KEY);
    if (savedDetail && this.getAttribute("detail") !== savedDetail) {
      this.setAttribute("detail", savedDetail);
    }
    this.renderShell();
    this.bindExternalControl();
    this.fetchRepoData();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue || !this.shadowRoot) return;
    if (name === "detail") {
      localStorage.setItem(STORAGE_KEY, newValue);
      this.renderData();
    } else if (name === "repo" && this.isConnected) {
      this.fetchRepoData();
    }
  }

  bindExternalControl() {
    const select = document.getElementById("detail-level");
    if (!select) return;
    select.value = this.getAttribute("detail") || "summary";
    select.addEventListener("change", (e) => {
      this.setAttribute("detail", e.target.value);
    });
  }

  renderShell() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          border: 1px solid var(--border-color, #ccc);
          border-radius: 8px;
          padding: 1rem;
          margin-top: 0.75rem;
          background: var(--card-bg, inherit);
          color: var(--text-color, inherit);
        }
        button {
          font: inherit;
          padding: 0.4rem 0.75rem;
          cursor: pointer;
        }
        button:focus-visible {
          outline: 2px solid var(--accent-color, currentColor);
          outline-offset: 2px;
        }
      </style>
      <div class="status" role="status" aria-live="polite"></div>
      <div class="content"></div>
      <button type="button" id="refresh-btn">Refresh Data</button>
    `;

    this.shadowRoot
      .getElementById("refresh-btn")
      .addEventListener("click", () => this.fetchRepoData());
  }

  async fetchRepoData() {
    const repo = this.getAttribute("repo");
    const statusEl = this.shadowRoot.querySelector(".status");
    const contentEl = this.shadowRoot.querySelector(".content");
    const btn = this.shadowRoot.getElementById("refresh-btn");

    if (!repo) return;
    btn.disabled = true;
    statusEl.textContent = "Loading latest repository info...";

    try {
      const response = await fetch(`https://api.github.com/repos/${repo}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      this._data = await response.json();
      statusEl.textContent = "";
      this.renderData();
    } catch (err) {
      contentEl.textContent = "";
      statusEl.textContent = `Could not load live GitHub data (${err.message}). Check your connection and retry.`;
    } finally {
      btn.disabled = false;
    }
  }

  renderData() {
    const contentEl = this.shadowRoot.querySelector(".content");
    if (!this._data || !contentEl) return;

    const detail = this.getAttribute("detail") || "summary";
    contentEl.textContent = "";

    const title = document.createElement("p");
    title.textContent = `Repository: ${this._data.full_name} (Updated: ${new Date(this._data.pushed_at).toLocaleDateString()})`;
    contentEl.appendChild(title);

    if (detail === "detailed") {
      const desc = document.createElement("p");
      desc.textContent = `Description: ${this._data.description || "No description provided."} | Default branch: ${this._data.default_branch}`;
      contentEl.appendChild(desc);
    }

    const link = document.createElement("a");
    link.href = this._data.html_url;
    link.textContent = "Open Repository on GitHub";
    contentEl.appendChild(link);
  }
}

customElements.define("github-release-card", GitHubReleaseCard);