# Agri-CPJ 論文報告

十個畫面的網頁報告。報告的論文是 Zhang 等，*Agri-CPJ: A training-free explainable framework for agricultural pest diagnosis using Caption-Prompt-Judge and LLM-as-a-Judge*，Computers and Electronics in Agriculture 254 (2026) 112404。

[報告網站](https://naritaroad.github.io/agri-CPJ-zhang26-report/) · [論文](https://doi.org/10.1016/j.compag.2026.112404) · [arXiv v1](https://arxiv.org/abs/2604.23701v1) · [作者的程式](https://github.com/CPJ-Agricultural/CPJ-Agricultural-Diagnosis)

[English](README.md) | **繁體中文**

## 報告內容

| 屏 | 主張 |
| --- | --- |
| 01 | 輸入是一張葉片照片加一句問題；分類題只看答案有沒有寫到正確的作物或病名 |
| 02 | 三個步驟各自呼叫現成模型，沒有訓練任何權重 |
| 03 | 步驟一先替描述打分，低於 τ 才重寫一次（式 1–3） |
| 04 | 步驟二從病害與作物兩個角度各寫一個答案（式 4–6） |
| 05 | 步驟三：評審只看描述與問題，替兩個答案打分（式 7–9） |
| 06 | 資料集、模型與每題成本 |
| 07 | CDDMBench 逐步結果與 z 檢定 |
| 08 | AgMMU：平均分數驗算得過，表 5 有 6 格不符合自己的還原規則 |
| 09 | 專家一致性（式 10）與沒有定義的「73% 正確」 |
| 10 | 哪些站得住、哪些站不住 |

- 論文數字一律從對應期刊頁碼的事實帳本抄來，畫面上標明 Paper、Derived、Code、Demo 或 Mismatch。
- 公式會動：滑桿與按鈕改變式 (2)、(3)、(6)、(7)、(9)、(10)、z 檢定與表 5 加權平均裡代入的值。
- 點彩色符號或虛線底的名詞，會看到定義：是什麼、屬於資料還是設定或算出來的量、從哪來、在哪一頁。
- 葉片照片取自 Wikimedia Commons，逐張標授權；提示詞從作者程式逐字引用（commit f9abd8f，MIT）。
- 中英切換、淺色與深色、鍵盤 ← → 換屏、投影模式放大字級。不用 CDN、不載外部字型、不追蹤。

> [!NOTE]
> 這是課堂報告，不是重現。這一版沒有跑任何模型，畫面上的結果都是論文自己的。我們不同意論文的地方，畫面上附兩處頁碼與算式。

## 本機預覽

```powershell
git clone https://github.com/naritaroad/agri-CPJ-zhang26-report.git
```

```powershell
py -3 -m http.server 8000 -d agri-CPJ-zhang26-report/site
```

再打開 <http://localhost:8000>。直接雙擊 `site/index.html` 開不起來，瀏覽器會擋 `file://` 的 ES module。

## 怎麼建置

報告在小組的私有 repo 撰寫，用一支 Python 腳本建置到 `site/`。靜態檢查全過才把這個資料夾複製過來：不能有講稿、提問頁、PDF，不能載入外部資源，每個數字都要能追到帳本，中英文要成對。

[.github/workflows/pages.yml](.github/workflows/pages.yml) 把 `site/` 部署到 GitHub Pages，若有講稿、提問頁、PDF、私有影像或私有版頁面就拒絕部署。

## 來源與授權

- 程式碼：MIT（[LICENSE](LICENSE)）。報告內容：CC BY 4.0（[LICENSE-CONTENT](LICENSE-CONTENT)），照片、論文節錄、字型、KaTeX 與引用的程式碼除外，各依其授權（[site/media/leaves/CREDITS.md](site/media/leaves/CREDITS.md)）。
- 照片：小麥莖鏽病，Yue Jin，USDA ARS（公有領域）；小麥葉鏽，Rasbak（CC BY-SA 3.0；我們裁切並標註後的版本同樣是 CC BY-SA 3.0）。都取自 Wikimedia Commons。
- 論文圖 1 的節錄 © 2026 Elsevier B.V.，用於評論。
- 字型：Noto Sans TC、IBM Plex Mono（SIL OFL 1.1），已子集化，授權在 `site/fonts/`。公式：KaTeX 0.19.1（MIT），在 `site/vendor/katex/`。
