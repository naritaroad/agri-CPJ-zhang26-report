# Agri-CPJ: a paper report

A ten-screen web report on Zhang et al., *Agri-CPJ: A training-free explainable framework for agricultural pest diagnosis using Caption-Prompt-Judge and LLM-as-a-Judge*, Computers and Electronics in Agriculture 254 (2026) 112404.

[Live report](https://naritaroad.github.io/agri-CPJ-zhang26-report/) · [Paper](https://doi.org/10.1016/j.compag.2026.112404) · [arXiv v1](https://arxiv.org/abs/2604.23701v1) · [Authors' code](https://github.com/CPJ-Agricultural/CPJ-Agricultural-Diagnosis)

**English** | [繁體中文](README.zh-TW.md)

## What is in the report

| Screen | Message |
| --- | --- |
| 01 | The input is one leaf photo plus one question; a classification answer counts if it names the right crop or disease |
| 02 | Three steps call existing models; nothing is trained |
| 03 | Step 1 scores the caption and rewrites it once if it is below τ (Eq. 1–3) |
| 04 | Step 2 writes a disease-view and a crop-view answer (Eq. 4–6) |
| 05 | Step 3: a judge that sees only the caption and the question scores both answers (Eq. 7–9) |
| 06 | Benchmarks, models and cost per query |
| 07 | CDDMBench results, step by step, with z tests |
| 08 | AgMMU: the averages check out, six cells of Table 5 do not |
| 09 | Expert agreement (Eq. 10) and the undefined “73% correct” |
| 10 | What holds and what does not |

- Every number from the paper is copied from a facts ledger keyed to journal page numbers and tagged Paper, Derived, Code, Demo or Mismatch on the screen.
- Equations are live: sliders and buttons change the values substituted into Eq. (2), (3), (6), (7), (9), (10), the z test and the Table 5 weighted average.
- Click a coloured symbol or an underlined term for its definition: what it is, whether it is data, a setting or a computed value, where it comes from, and the page.
- Leaf photos are real photos from Wikimedia Commons with their licences; prompts are quoted verbatim from the authors' code (commit f9abd8f, MIT).
- English and Traditional Chinese, light and dark, keyboard navigation (← →), a projector mode for larger type. No CDN, no external fonts, no tracking.

> [!NOTE]
> This is a course report, not a reproduction. We did not run any model for this version; results shown are the paper's own. Where we disagree with the paper, the screen gives both page references and the arithmetic.

## Run locally

```powershell
git clone https://github.com/naritaroad/agri-CPJ-zhang26-report.git
```

```powershell
py -3 -m http.server 8000 -d agri-CPJ-zhang26-report/site
```

Then open <http://localhost:8000>. Opening `site/index.html` directly from disk does not work, because browsers block ES modules over `file://`.

## How it is built

The report is written in a private group repository and built with a small Python script into `site/`. Only that built folder is copied here, after static checks pass: no speaker notes, no Q&A page, no PDFs, no external requests, every number traceable to the ledger, paired English and Chinese text.

[.github/workflows/pages.yml](.github/workflows/pages.yml) deploys `site/` to GitHub Pages and refuses to publish speaker notes, the Q&A page, any PDF, private media or the private build of the page.

## Credits and licences

- Code: MIT ([LICENSE](LICENSE)). Report content: CC BY 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)), except the photos, the paper excerpt, fonts, KaTeX and quoted code, which keep their own licences ([site/media/leaves/CREDITS.md](site/media/leaves/CREDITS.md)).
- Photos: wheat stem rust by Yue Jin, USDA ARS (public domain); wheat leaf rust by Rasbak (CC BY-SA 3.0; our cropped and annotated version is also CC BY-SA 3.0). Both via Wikimedia Commons.
- The excerpt of the paper's Fig. 1 is © 2026 Elsevier B.V., shown for comment and review.
- Fonts: Noto Sans TC and IBM Plex Mono (SIL OFL 1.1), subset; licences in `site/fonts/`. Equations: KaTeX 0.19.1 (MIT), in `site/vendor/katex/`.
