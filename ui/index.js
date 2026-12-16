// Cmajor Patch View — Famisynth (Famicom / NES Controller Style UI)

const PARAMS = [
  // Row 0 (8 columns) — pAPU Oscillators
  { id: "p1Duty",        label: "P1 DUTY",          short: "DUTY",    min: 0,    max: 3,     step: 1,    def: 2,    unit: "",   choices: ["12.5%", "25%", "50%", "75%"] },
  { id: "p1Level",       label: "P1 LEVEL",         short: "P1 LVL",  min: 0,    max: 15,    step: 1,    def: 12,   unit: "" },
  { id: "p1Fine",        label: "P1 DETUNE",        short: "P1 DET",  min: -50,  max: 50,    step: 1,    def: -6,   unit: "c" },
  { id: "p2Duty",        label: "P2 DUTY",          short: "P2 DTY",  min: 0,    max: 3,     step: 1,    def: 1,    unit: "",   choices: ["12.5%", "25%", "50%", "75%"] },
  { id: "p2Level",       label: "P2 LEVEL",         short: "P2 LVL",  min: 0,    max: 15,    step: 1,    def: 10,   unit: "" },
  { id: "p2Fine",        label: "P2 DETUNE",        short: "P2 DET",  min: -50,  max: 50,    step: 1,    def: 6,    unit: "c" },
  { id: "triLevel",      label: "TRI LEVEL",        short: "TRI",     min: 0,    max: 15,    step: 1,    def: 14,   unit: "" },
  { id: "noiseLevel",    label: "NOISE LVL",        short: "NOISE",   min: 0,    max: 15,    step: 1,    def: 0,    unit: "" },

  // Row 1 (8 columns) — Noise Ramp, Mode & TB-303 VCF
  { id: "noisePeriod",   label: "NOISE PERIOD",     short: "N. PER",  min: 0,    max: 15,    step: 1,    def: 6,    unit: "" },
  { id: "noiseEnvMod",   label: "NOISE RAMP ENV",   short: "N. ENV",  min: -15,  max: 15,    step: 1,    def: 0,    unit: "" },
  { id: "noiseMode",     label: "NOISE MODE",       short: "N. MODE", min: 0,    max: 1,     step: 1,    def: 0,    unit: "",   choices: ["WHITE", "METAL"] },
  { id: "vcfCutoff",     label: "303 CUTOFF",       short: "CUTOFF",  min: 20,   max: 18000, step: 1,    def: 950,  unit: "Hz", log: true },
  { id: "vcfResonance",  label: "303 RESO",         short: "RESO",    min: 0,    max: 100,   step: 1,    def: 48,   unit: "%" },
  { id: "vcfEnvMod",     label: "303 ENVMOD",       short: "ENVMOD",  min: -100, max: 100,   step: 1,    def: 55,   unit: "%" },
  { id: "vcfDecay",      label: "303 / RAMP DEC",   short: "DECAY",   min: 20,   max: 2500,  step: 1,    def: 320,  unit: "ms", log: true },
  { id: "accentAmount",  label: "303 ACCENT",       short: "ACCENT",  min: 0,    max: 100,   step: 1,    def: 65,   unit: "%" },

  // Row 2 (8 columns) — Juno ADSR, LFO & Master
  { id: "junoAttack",    label: "JUNO ATK",         short: "ATK",     min: 1,    max: 3000,  step: 1,    def: 4,    unit: "ms", log: true },
  { id: "junoDecay",     label: "JUNO DEC",         short: "DEC",     min: 5,    max: 4000,  step: 1,    def: 380,  unit: "ms", log: true },
  { id: "junoSustain",   label: "JUNO SUS",         short: "SUS",     min: 0,    max: 100,   step: 1,    def: 65,   unit: "%" },
  { id: "junoRelease",   label: "JUNO REL",         short: "REL",     min: 5,    max: 4000,  step: 1,    def: 240,  unit: "ms", log: true },
  { id: "lfoRate",       label: "LFO RATE",         short: "LFO",     min: 0.1,  max: 20.0,  step: 0.05, def: 4.5,  unit: "Hz", log: true },
  { id: "lfoVcfDepth",   label: "LFO -> VCF",       short: "LFO VCF", min: 0,    max: 100,   step: 1,    def: 12,   unit: "%" },
  { id: "lfoPitchDepth", label: "LFO -> VIBRATO",   short: "VIBRATO", min: 0,    max: 100,   step: 1,    def: 8,    unit: "%" },
  { id: "masterGain",    label: "MASTER VOL",       short: "MASTER",  min: -36,  max: 12,    step: 0.1,  def: -6,   unit: "dB" }
];

// Secondary / Pill button controllable switches
const EXTRA_CONTROLS = {
  voiceMode:     { label: "VOICE MODE",  choices: ["POLY 6V", "MONO 303"],              min: 0, max: 1, def: 0 },
  chorusMode:    { label: "JUNO CHORUS", choices: ["OFF", "MODE I", "MODE II", "I + II"], min: 0, max: 3, def: 1 },
  clockStandard: { label: "CPU CLOCK",   choices: ["NTSC 2A03", "PAL 2A07"],            min: 0, max: 1, def: 0 },
  percKitMode:   { label: "MODE",        choices: ["SYNTH", "SMB1 KIT"],                min: 0, max: 1, def: 0 }
};

class Synth2A03View extends HTMLElement {
  constructor(patchConnection) {
    super();
    this.patchConnection = patchConnection;
    this.values = {};
    this.selectedIdx = 8; // Default highlight: NOISE PERIOD

    PARAMS.forEach(p => { this.values[p.id] = p.def; });
    Object.keys(EXTRA_CONTROLS).forEach(k => { this.values[k] = EXTRA_CONTROLS[k].def; });

    this.attachShadow({ mode: "open" });
    this.render();
    this.bindEvents();
    this.updateSelection();
  }

  connectedCallback() {
    this.paramListener = ({ endpointID, value }) => {
      if (this.values[endpointID] !== undefined) {
        this.values[endpointID] = value;
        this.updateUI(endpointID);
      }
    };

    if (this.patchConnection) {
      this.patchConnection.addAllParameterListener(this.paramListener);
      Object.keys(this.values).forEach(id => {
        this.patchConnection.requestParameterValue(id);
      });
    }
  }

  disconnectedCallback() {
    if (this.patchConnection && this.paramListener) {
      this.patchConnection.removeAllParameterListener(this.paramListener);
    }
  }

  sendParam(id, val) {
    this.values[id] = val;
    if (this.patchConnection) {
      this.patchConnection.sendEventOrValue(id, val);
    }
    this.updateUI(id);
  }

  formatValue(param, val) {
    if (param.choices) {
      const idx = Math.max(0, Math.min(param.choices.length - 1, Math.round(val)));
      return param.choices[idx];
    }
    if (param.step >= 1) return `${Math.round(val)}${param.unit || ""}`;
    return `${val.toFixed(1)}${param.unit || ""}`;
  }

  normToVal(param, norm) {
    norm = Math.max(0, Math.min(1, norm));
    let raw;
    if (param.log && param.min > 0) {
      raw = param.min * Math.pow(param.max / param.min, norm);
    } else {
      raw = param.min + norm * (param.max - param.min);
    }
    if (param.step) {
      raw = Math.round(raw / param.step) * param.step;
    }
    return Math.max(param.min, Math.min(param.max, raw));
  }

  valToNorm(param, val) {
    if (param.log && param.min > 0) {
      return Math.log(Math.max(param.min, val) / param.min) / Math.log(param.max / param.min);
    }
    return (val - param.min) / (param.max - param.min);
  }

  nudgeSelected(deltaSteps) {
    const param = PARAMS[this.selectedIdx];
    if (!param) return;
    const step = param.step || 1;
    const next = Math.max(param.min, Math.min(param.max, this.values[param.id] + deltaSteps * step));
    const rounded = Math.round(next / step) * step;
    this.sendParam(param.id, Math.max(param.min, Math.min(param.max, rounded)));
  }

  cycleExtra(id) {
    const ctrl = EXTRA_CONTROLS[id];
    if (!ctrl) return;
    const next = (Math.round(this.values[id]) + 1) % ctrl.choices.length;
    this.sendParam(id, next);
  }

  render() {
    const cellsHtml = PARAMS.map((p, idx) => {
      const norm = this.valToNorm(p, this.values[p.id]);
      const pct = Math.max(0, Math.min(100, norm * 100)).toFixed(1);
      return `
        <div class="param-cell" data-idx="${idx}" data-id="${p.id}">
          <div class="param-short">${p.short}</div>
          <div class="param-val" id="val-${p.id}">${this.formatValue(p, this.values[p.id])}</div>
          <div class="param-bar">
            <div class="param-fill" id="fill-${p.id}" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const pillsHtml = Object.entries(EXTRA_CONTROLS).map(([id, ctrl]) => `
      <div class="pill-group">
        <button class="pill-btn" data-extra="${id}" title="${ctrl.label}"></button>
        <div class="pill-label">${ctrl.label}</div>
        <div class="pill-state" id="extra-${id}">${this.formatValue(ctrl, this.values[id])}</div>
      </div>
    `).join("");

    this.shadowRoot.innerHTML = `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Press+Start+2P&family=Share+Tech+Mono&display=swap');

        :host {
          display: block;
          width: 1060px;
          height: 420px;
          user-select: none;
          font-family: 'Share Tech Mono', monospace;
          background: #E2E2E2;
          box-sizing: border-box;
          overflow: hidden;
        }

        * {
          box-sizing: border-box;
        }

        .shell {
          position: relative;
          width: 100%;
          height: 100%;
          background: #E4E4E4;
          padding: 24px 22px 22px 20px;
          border: 3px solid #CCCCCC;
          box-shadow: inset 0 2px 0 #FFFFFF, inset 0 -3px 0 #BDBDBD;
        }

        .faceplate {
          position: relative;
          width: 100%;
          height: 100%;
          background: #2C3542;
          border-radius: 3px;
          box-shadow: inset 0 2px 6px rgba(0,0,0,0.45);
        }

        .header-cutout {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 344px;
          height: 94px;
          background: #E4E4E4;
          border-bottom-left-radius: 4px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding-bottom: 4px;
          box-shadow: inset 2px -2px 0 #D0D0D0;
        }

        .brand-title {
          font-family: 'Orbitron', sans-serif;
          font-weight: 900;
          font-size: 27px;
          letter-spacing: 2.5px;
          color: #F43E3E;
          text-shadow: 0 1px 0 rgba(255,255,255,0.7);
          line-height: 1.1;
        }

        .brand-sub {
          font-family: 'Press Start 2P', monospace;
          font-size: 7.5px;
          color: #5C6573;
          letter-spacing: 1px;
          margin-top: 6px;
        }

        /* Left D-Pad + A/B Controls */
        .left-cluster {
          position: absolute;
          left: 22px;
          top: 32px;
          width: 170px;
          height: 310px;
        }

        .dpad {
          position: relative;
          width: 108px;
          height: 108px;
          margin: 0 auto 24px auto;
        }

        .dpad-btn {
          position: absolute;
          background: #1B1F24;
          border: 2px solid #111317;
          color: #8E99A8;
          font-size: 11px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 3px 0 #0D0F12;
        }

        .dpad-btn:active {
          transform: translateY(2px);
          box-shadow: 0 1px 0 #0D0F12;
        }

        .dpad-up    { top: 0;   left: 36px; width: 36px; height: 36px; border-radius: 4px 4px 0 0; }
        .dpad-down  { top: 72px;left: 36px; width: 36px; height: 36px; border-radius: 0 0 4px 4px; }
        .dpad-left  { top: 36px;left: 0;    width: 36px; height: 36px; border-radius: 4px 0 0 4px; }
        .dpad-right { top: 36px;left: 72px; width: 36px; height: 36px; border-radius: 0 4px 4px 0; }
        .dpad-mid   { position: absolute; top: 36px; left: 36px; width: 36px; height: 36px; background: #1B1F24; pointer-events: none; }

        .ab-row {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-top: 14px;
        }

        .action-bezel {
          width: 58px;
          height: 58px;
          background: #DCDCDC;
          border-radius: 3px;
          padding: 5px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 0 #1A1F27;
        }

        .action-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: none;
          background: radial-gradient(circle at 35% 30%, #FF5C5C, #C82323);
          box-shadow: inset 0 2px 2px rgba(255,255,255,0.45), 0 3px 0 #7E1313;
          color: #FFFFFF;
          font-family: 'Press Start 2P', monospace;
          font-size: 10px;
          cursor: pointer;
        }

        .action-btn:active {
          transform: translateY(2px);
          box-shadow: 0 1px 0 #7E1313;
        }

        .ab-labels {
          display: flex;
          justify-content: center;
          gap: 58px;
          margin-top: 6px;
          color: #F43E3E;
          font-family: 'Press Start 2P', monospace;
          font-size: 9px;
        }

        /* Center/Right LCD Matrix & Pills */
        .main-panel {
          position: absolute;
          left: 210px;
          top: 18px;
          right: 20px;
          bottom: 18px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .top-bar {
          width: 430px;
          height: 68px;
          background: #141A17;
          border: 3px solid #8A939E;
          border-radius: 3px;
          padding: 8px 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: inset 0 2px 8px rgba(0,0,0,0.8);
        }

        .lcd-header {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #5FA878;
          letter-spacing: 0.8px;
        }

        .lcd-main {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
        }

        .lcd-param-name {
          font-family: 'Press Start 2P', monospace;
          font-size: 11px;
          color: #8CF5A8;
          text-shadow: 0 0 6px rgba(140, 245, 168, 0.35);
        }

        .lcd-param-val {
          font-family: 'Press Start 2P', monospace;
          font-size: 13px;
          color: #F7D560;
          text-shadow: 0 0 6px rgba(247, 213, 96, 0.35);
        }

        .param-grid {
          display: grid;
          grid-template-columns: repeat(8, 1fr);
          grid-template-rows: repeat(3, 1fr);
          gap: 7px;
          height: 192px;
          background: #1B212A;
          padding: 8px;
          border: 2px solid #4A5566;
          border-radius: 3px;
        }

        .param-cell {
          background: #232B36;
          border: 1.5px solid #3A4454;
          border-radius: 2px;
          padding: 5px 6px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          cursor: ns-resize;
          transition: border-color 0.08s, background 0.08s;
        }

        .param-cell:hover {
          border-color: #7D8CA3;
        }

        .param-cell.selected {
          background: #2A3544;
          border-color: #F43E3E;
          box-shadow: inset 0 0 0 1px rgba(244, 62, 62, 0.5);
        }

        .param-short {
          font-size: 10.5px;
          color: #B4C0D0;
          letter-spacing: 0.5px;
          white-space: nowrap;
          overflow: hidden;
        }

        .param-cell.selected .param-short {
          color: #FFFFFF;
        }

        .param-val {
          font-size: 13px;
          font-weight: bold;
          color: #7CE89E;
          text-align: right;
        }

        .param-bar {
          width: 100%;
          height: 5px;
          background: #12161C;
          border-radius: 1px;
          overflow: hidden;
        }

        .param-fill {
          height: 100%;
          background: #F43E3E;
        }

        .pill-strip {
          height: 58px;
          background: #DCDCDC;
          border-radius: 3px;
          padding: 6px 16px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          align-items: center;
          box-shadow: inset 0 2px 0 #FFFFFF, 0 2px 0 #161B22;
        }

        .pill-group {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
        }

        .pill-btn {
          width: 46px;
          height: 13px;
          border-radius: 7px;
          border: 1.5px solid #1C2026;
          background: #363D47;
          box-shadow: 0 2px 0 #15181C;
          cursor: pointer;
        }

        .pill-btn:active {
          transform: translateY(1px);
          box-shadow: 0 1px 0 #15181C;
        }

        .pill-label {
          font-family: 'Press Start 2P', monospace;
          font-size: 6.5px;
          color: #C82323;
          letter-spacing: 0.4px;
        }

        .pill-state {
          font-size: 11px;
          font-weight: bold;
          color: #232A34;
        }
      </style>

      <div class="shell">
        <div class="faceplate">
          <div class="header-cutout">
            <div class="brand-title">2A03 SYNTH</div>
            <div class="brand-sub">pAPU × TB-303 × JUNO-60</div>
          </div>

          <div class="left-cluster">
            <div class="dpad">
              <button class="dpad-btn dpad-up" data-dir="up" title="Previous Row">▲</button>
              <button class="dpad-btn dpad-left" data-dir="left" title="Previous Parameter">◀</button>
              <div class="dpad-mid"></div>
              <button class="dpad-btn dpad-right" data-dir="right" title="Next Parameter">▶</button>
              <button class="dpad-btn dpad-down" data-dir="down" title="Next Row">▼</button>
            </div>

            <div class="ab-row">
              <div class="action-bezel">
                <button class="action-btn" id="btn-b" title="Decrease Selected Parameter">B</button>
              </div>
              <div class="action-bezel">
                <button class="action-btn" id="btn-a" title="Increase Selected Parameter">A</button>
              </div>
            </div>
            <div class="ab-labels">
              <span>-</span>
              <span>+</span>
            </div>
          </div>

          <div class="main-panel">
            <div class="top-bar">
              <div class="lcd-header">
                <span>RICOH 2A03 / 2A07 HYBRID</span>
                <span id="lcd-slot">CH 09/24</span>
              </div>
              <div class="lcd-main">
                <span class="lcd-param-name" id="lcd-name">NOISE PERIOD</span>
                <span class="lcd-param-val" id="lcd-val">6</span>
              </div>
            </div>

            <div class="param-grid">
              ${cellsHtml}
            </div>

            <div class="pill-strip">
              ${pillsHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    const cells = this.shadowRoot.querySelectorAll(".param-cell");
    cells.forEach(cell => {
      const idx = Number(cell.dataset.idx);
      const param = PARAMS[idx];

      cell.addEventListener("mousedown", e => {
        e.preventDefault();
        this.selectedIdx = idx;
        this.updateSelection();

        if (param.choices && e.detail === 1 && !e.shiftKey) {
          // Allow drag or click-to-cycle for discrete choices
        }

        const startY = e.clientY;
        const startNorm = this.valToNorm(param, this.values[param.id]);
        let moved = false;

        const onMove = ev => {
          const dy = startY - ev.clientY;
          if (Math.abs(dy) > 2) moved = true;
          const sensitivity = ev.shiftKey ? 500 : 160;
          const nextNorm = startNorm + dy / sensitivity;
          this.sendParam(param.id, this.normToVal(param, nextNorm));
        };

        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          if (!moved && param.choices) {
            const next = (Math.round(this.values[param.id]) + 1) % param.choices.length;
            this.sendParam(param.id, next);
          }
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });

      cell.addEventListener("dblclick", () => {
        this.sendParam(param.id, param.def);
      });

      cell.addEventListener("wheel", e => {
        e.preventDefault();
        this.selectedIdx = idx;
        this.updateSelection();
        this.nudgeSelected(e.deltaY < 0 ? 1 : -1);
      }, { passive: false });
    });

    this.shadowRoot.querySelectorAll(".dpad-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const dir = btn.dataset.dir;
        const cols = 8;
        const total = PARAMS.length;
        if (dir === "left")  this.selectedIdx = (this.selectedIdx - 1 + total) % total;
        if (dir === "right") this.selectedIdx = (this.selectedIdx + 1) % total;
        if (dir === "up")    this.selectedIdx = (this.selectedIdx - cols + total) % total;
        if (dir === "down")  this.selectedIdx = (this.selectedIdx + cols) % total;
        this.updateSelection();
      });
    });

    this.shadowRoot.getElementById("btn-b").addEventListener("click", () => this.nudgeSelected(-1));
    this.shadowRoot.getElementById("btn-a").addEventListener("click", () => this.nudgeSelected(1));

    this.shadowRoot.querySelectorAll(".pill-btn").forEach(btn => {
      btn.addEventListener("click", () => this.cycleExtra(btn.dataset.extra));
    });
  }

  updateSelection() {
    this.shadowRoot.querySelectorAll(".param-cell").forEach((cell, idx) => {
      cell.classList.toggle("selected", idx === this.selectedIdx);
    });
    const param = PARAMS[this.selectedIdx];
    if (param) {
      this.shadowRoot.getElementById("lcd-slot").textContent = `CH ${String(this.selectedIdx + 1).padStart(2, "0")}/${PARAMS.length}`;
      this.shadowRoot.getElementById("lcd-name").textContent = param.label;
      this.shadowRoot.getElementById("lcd-val").textContent = this.formatValue(param, this.values[param.id]);
    }
  }

  updateUI(id) {
    const param = PARAMS.find(p => p.id === id);
    if (param) {
      const val = this.values[id];
      const valEl = this.shadowRoot.getElementById(`val-${id}`);
      const fillEl = this.shadowRoot.getElementById(`fill-${id}`);
      if (valEl) valEl.textContent = this.formatValue(param, val);
      if (fillEl) {
        const pct = Math.max(0, Math.min(100, this.valToNorm(param, val) * 100));
        fillEl.style.width = `${pct.toFixed(1)}%`;
      }
      if (PARAMS[this.selectedIdx]?.id === id) {
        this.shadowRoot.getElementById("lcd-val").textContent = this.formatValue(param, val);
      }
      return;
    }

    const extra = EXTRA_CONTROLS[id];
    if (extra) {
      const extraEl = this.shadowRoot.getElementById(`extra-${id}`);
      if (extraEl) extraEl.textContent = this.formatValue(extra, this.values[id]);
    }
  }
}

window.customElements.define("synth-2a03-view", Synth2A03View);

export default function createPatchView(patchConnection) {
  return new Synth2A03View(patchConnection);
}