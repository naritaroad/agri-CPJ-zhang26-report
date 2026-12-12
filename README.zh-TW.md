# Agri-CPJ 小組論文報告

報告的論文是 Zhang 等，*Agri-CPJ: A training-free explainable framework for agricultural pest diagnosis using Caption-Prompt-Judge and LLM-as-a-Judge*，Computers and Electronics in Agriculture 254 (2026) 112404。

[報告網站](https://naritaroad.github.io/agri-CPJ-zhang26-report/) · [論文](https://doi.org/10.1016/j.compag.2026.112404) · [arXiv](https://arxiv.org/abs/2604.23701) · [作者的程式](https://github.com/CPJ-Agricultural/CPJ-Agricultural-Diagnosis)

[English](README.md) | **繁體中文**

> [!NOTE]
> 製作中。網站目前只有一頁首頁，報告內容還在寫。

## 論文在做什麼

Agri-CPJ 不訓練任何模型，只用提示詞從病葉照片診斷作物病害。先請視覺語言模型描述葉子（Caption），再讓較小的模型從「病害」與「作物」兩個角度各寫一個答案（Prompt），最後請大型語言模型當評審，選出較好的答案並寫下理由（Judge）。每一步都留下人看得懂的文字。

## 檔案

```text
site/                       建置好的報告，原樣部署到 GitHub Pages
.github/workflows/pages.yml push 到 main 且改到 site/ 時部署
LICENSE                     程式碼，MIT
LICENSE-CONTENT             報告內容，CC BY 4.0
```

報告在另一個小組共用的私有 repo 撰寫與建置，這裡只收建置好的 `site/`。講稿、提問備答與論文全文不公開。

## 本機預覽

```powershell
git clone https://github.com/naritaroad/agri-CPJ-zhang26-report.git
cd agri-CPJ-zhang26-report
py -3 -m http.server 8000 -d site
```

再打開 <http://localhost:8000>。

## 部署

[.github/workflows/pages.yml](.github/workflows/pages.yml) 把 `site/` 上傳到 GitHub Pages。`site/` 裡若有講稿頁、提問頁或任何 PDF，部署會直接失敗。repo 設定的 **Pages → Source** 是 **GitHub Actions**。

## 授權

程式碼用 MIT（[LICENSE](LICENSE)），報告內容用 CC BY 4.0（[LICENSE-CONTENT](LICENSE-CONTENT)）。論文的圖表著作權屬原出版者，只以註明出處的節錄出現。
