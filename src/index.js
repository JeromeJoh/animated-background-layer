class GridBgAnimation extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
          <style>
            :host {
              position: fixed;
              inset: 0;
              z-index: -1;
              pointer-events: none;
            }
            main {
              width: 100dvw;
              height: 100dvh;
              display: grid;
              opacity: 0.4;
              box-sizing: border-box;
            }
            section div {
              background: inherit;
              border-radius: 10%;
              // corner-shape: scoop;
              width: 100%;
              height: 100%;
              transform-origin: center;
            }
          </style>
          <main id="grid"></main>
        `;
    this.main = this.shadowRoot.querySelector("#grid");
    this.resizeTimer = null;

    this.config = {
      aspectRatio: 1,
      gap: "6.67px",
      color: "#decade",
      fadeOutDelay: 0.2,
      fadeOutDuration: 0.4,
    };
  }

  connectedCallback() {
    this.config.aspectRatio = parseFloat(this.getAttribute("aspect-ratio")) || this.config.aspectRatio;
    this.config.gap = this.getAttribute("gap") || this.config.gap;
    this.config.color = this.getAttribute("color") || this.config.color;
    this.config.shortSideCols = this.getAttribute("color") || this.config.color;

    this.main.style.gap = this.config.gap;
    this.main.style.color = this.config.color;
    this.main.style.padding = this.config.gap; // gap 同时赋值给 padding
    this.init();
    window.addEventListener("resize", this.handleResize);
  }

  disconnectedCallback() {
    window.removeEventListener("resize", this.handleResize);
  }

  handleResize = () => {
    clearTimeout(this.resizeTimer);
    this.resizeTimer = setTimeout(() => {
      this.createGrid();
      this.animateGrid();
    }, 400);
  }

  createGrid() {
    this.main.innerHTML = "";

    const width = window.innerWidth;
    const height = window.innerHeight;
    const shortSideLength = Math.min(width, height);
    const longSideLength = Math.max(width, height);
    const shortSideCols = 12;
    const halfOfCellSize = shortSideLength / (shortSideCols * 3 + 1);
    this.config.gap = halfOfCellSize.toFixed(2) + "px";
    const longSideCols = Math.ceil(((longSideLength / halfOfCellSize) - 1) / 3);

    this.main.style.gridTemplateColumns = `repeat(${longSideCols}, 1fr)`;
    this.main.style.gridTemplateRows = `repeat(${shortSideCols}, 1fr)`;
    this.main.style.gap = this.config.gap;
    const oFragment = document.createDocumentFragment();
    for (let i = 0; i < shortSideCols * longSideCols; i++) {
      const div = document.createElement("div");
      div.style.aspectRatio = this.config.aspectRatio;
      div.style.background = this.config.color;
      const section = document.createElement("section");
      section.appendChild(div);
      oFragment.appendChild(section);
    }
    this.main.appendChild(oFragment);
  }

  animateGrid() {
    import("https://cdn.jsdelivr.net/npm/gsap@3.12.2/+esm").then(({ default: gsap }) => {
      const grids = gsap.utils.toArray(this.main.querySelectorAll("div"));

      const tl = gsap.timeline();
      tl.from(grids, {
        scale: 0,
        duration: 0.5,
        ease: "back.out(1.7)",
        stagger: { amount: 0.6, from: "start", grid: "auto" },
      });
      tl.to(grids, {
        opacity: 0,
        transformOrigin: 'right bottom',
        duration: this.config.fadeOutDuration,
        delay: this.config.fadeOutDelay,
        ease: "power1.out",
        stagger: { amount: 0.4, from: "end", grid: "auto" },
      });
    })
  }

  init() {
    this.createGrid();
    this.animateGrid();
  }
}

customElements.define("grid-bg-animation", GridBgAnimation);