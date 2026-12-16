# 2A03 Synth (soon to be changed to Famisynth)

A **Ricoh 2A03/2A07 pAPU × Roland TB-303 VCF × Juno-60/106 BBD Chorus Hybrid Synthesizer** built in [Cmajor](https://cmajor.dev/).

Born from a *"what-if"* vintage hardware concept trying to imagine an 80s synthesizer built around a Famicom/NES sound chip inside a Juno-style architecture with a TB-303 filter, 2A03 Synth combines 8x-oversampled console oscillators with squelchy acid filtering and lush stereo BBD chorus. Generated with **Gemini 4 Hydrogen**.

## Features

* **Ricoh 2A03 (NTSC) & 2A07 (PAL) pAPU Engine:** Models dual pulse channels (`12.5%`, `25%`, `50%`, `75%` duty cycles with hardware sweep), a triangle channel (with `-1`/`-2` octave sub option), and a 15-bit LFSR noise generator (`White` 32,767-step / `Metallic` 93-step, `60 Hz`/`50 Hz` frame-stepped period ramps, plus an **SMB1 Drum Kit** mode), summed through a non-linear 2A03 resistor-ladder DAC and NES motherboard filter (`90 Hz` HPF + `14 kHz` LPF)[cite: 39].
* **Roland TB-303 Diode Ladder VCF & Voice Modes:** Features a resonant 4-pole diode ladder filter (`20 Hz–18 kHz`) with bipolar envelope modulation, decay, and velocity-triggered **Accent**, playable in **6-Voice Polyphonic** or **Mono 303-Legato Glide** mode[cite: 39].
* **Juno-60/106 Modulation & Stereo BBD Chorus:** Includes a Juno-style ADSR/Gate VCA, delayed triangle LFO (routable to pitch, VCF, and pulse duty), voice stereo spread, and a 2x-oversampled stereo BBD chorus (**Mode I**, **Mode II**, and **I + II**)[cite: 39].
* **Controller-Inspired Matrix UI:** Navigate and tweak the 24-parameter grid directly or via the interactive D-Pad, `A`/`B` step buttons, and live LCD readout[cite: 37].

## How to Use

1. **Download Cmajor:** Install the Cmajor tools/plugin from [cmajor.dev](https://cmajor.dev/) (or the Cmajor extension in VS Code).
2. **Download the code:** Clone this repository or download and unzip the release files (keep `2A03Synth.cmajorpatch`, `2A03Synth.cmajor`, and `ui/index.js` in the same folder structure)[cite: 38].
3. **Load the patch:** Open `2A03Synth.cmajorpatch` in Cmajor or load it as a virtual instrument inside the Cmajor plugin in your host/DAW[cite: 38].

## Known Limitations & Notes

* **UI redesign planned:** The current controller-themed interface was adapted from an early Figma sketch and drifted during AI iterations; a visual overhaul is planned.
* **Cmajor wrapper format:** Shipped as a raw Cmajor patch rather than a compiled native plugin binary, so standard VST3/CLAP host integration features depend on the Cmajor wrapper (including shared UI window/drag quirks).

## Roadmap & Contributing

* **Community contributions welcome:** If you have deep knowledge of vintage console sound chips (Ricoh 2A03/2A07, NES/Famicom hardware quirks, expansion audio, etc.), PRs and accuracy improvements to the chip emulation are very welcome!
* Heavily redesign the UI from the ground up with a cleaner, more faithful layout.
* Export and ship native **VST3** and **CLAP** builds in a future release.
* As always most my plugins I treat more as a proof of concept products.

## License

MIT
