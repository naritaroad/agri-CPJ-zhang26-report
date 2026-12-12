# Agri-CPJ: a group paper report

A web report on Zhang et al., *Agri-CPJ: A training-free explainable framework for agricultural pest diagnosis using Caption-Prompt-Judge and LLM-as-a-Judge*, Computers and Electronics in Agriculture 254 (2026) 112404.

[Live site](https://naritaroad.github.io/agri-CPJ-zhang26-report/) · [Paper](https://doi.org/10.1016/j.compag.2026.112404) · [arXiv](https://arxiv.org/abs/2604.23701) · [Authors' code](https://github.com/CPJ-Agricultural/CPJ-Agricultural-Diagnosis)

**English** | [繁體中文](README.zh-TW.md)

> [!NOTE]
> Work in progress. The site currently holds a single landing page; the report itself is still being written.

## What the paper does

Agri-CPJ diagnoses crop diseases from leaf photos without training any model. A vision-language model first writes a structured description of the leaf (Caption). A smaller model then answers the question twice, once from the disease angle and once from the crop angle (Prompt). A large language model acts as judge, picks the better answer and explains why (Judge). Every step leaves text a person can read.

## Repository layout

```text
site/                       built report, deployed as is to GitHub Pages
.github/workflows/pages.yml deploys site/ on every push to main that touches it
LICENSE                     MIT, for code
LICENSE-CONTENT             CC BY 4.0, for report content
```

The report is written and built in a separate private repository with the course group. Only the built `site/` comes here. Speaker notes, Q&A preparation and the paper's full text stay private.

## Run locally

```powershell
git clone https://github.com/naritaroad/agri-CPJ-zhang26-report.git
cd agri-CPJ-zhang26-report
py -3 -m http.server 8000 -d site
```

Then open <http://localhost:8000>.

## Deployment

[.github/workflows/pages.yml](.github/workflows/pages.yml) uploads `site/` to GitHub Pages. It fails the run if `site/` contains speaker notes, the Q&A page or any PDF. In the repository settings, **Pages → Source** is set to **GitHub Actions**.

## License

Code is MIT ([LICENSE](LICENSE)). Report content is CC BY 4.0 ([LICENSE-CONTENT](LICENSE-CONTENT)). Figures and tables from the paper remain the publisher's copyright and appear only as cited excerpts.
