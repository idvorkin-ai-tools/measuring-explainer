# Rating a feeling 1 to 10 tells you little more than 1 to 5

A one-page explainer on measuring subjective things: 1 to 5, 1 to 10 or words, how much resolution is worth, and what a summary number hides. Live: https://idvorkin-ai-tools.github.io/measuring-explainer/

- Static files, no build: `index.html`, `style.css`, `app.js`, `fonts/`, `visuals/`.
- Run: `python3 -m http.server 8704 --bind 127.0.0.1`
- Sources, exact words and what couldn't be confirmed: `docs/research/findings.md`. Change a number there first, then on the page.
- `node tools/test_model.mjs` checks the slider's model and the arithmetic on the page.
- Quotations use `<q>` inside a link to the source, in Courier Prime. Everything else is Saira. Both are SIL OFL.
- Pictures: Muse Image 2, keyed onto transparency.
