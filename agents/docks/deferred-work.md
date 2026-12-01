- source_plan: `agents/docks/plan-atlas-techniki-pionowy-kadr.md`
  summary: Tokenize hardcoded `#fff` media-frame backgrounds (`.technique-photo-frame`, `.glossary-image`) to `var(--white)`.
  evidence: Quick review found non-token `#fff`; pre-existing, not introduced by this change; `#fff` ≠ `--white` (`#fffdf8`) so a swap would render `#fff`→`#fffdf8` and also touch `/slownik`, outside this change's scope. Note `--white` is itself off-pure-white; choosing it changes rendering.
