# 世界文字圖鑑｜文字學與歷史語言學

[進入網站](https://christzutingsu.github.io/worldwritesystem/) · [課程目錄](https://christzutingsu.github.io/worldwritesystem/#course) · [資料來源與範圍](https://christzutingsu.github.io/worldwritesystem/#sources)

繁體中文自學網站。主線是四個單元、20 課：文字記錄什麼、文字的傳播與改造、比較法與語音變化、接觸與語法變化的證據。每課有對照材料、課後題、解析與延伸閱讀。可以從第 5 課拆解 Unicode、第 10 課組合韓文音節塊，或在第 12 課用已觀察的語音對應預測新材料。

課程以外可選兩種文字並排比較、探索語言親緣、閱讀器物與地圖，再練習字形與聽辨。筆記可匯出，收藏、進度和待複習題目儲存在目前的瀏覽器。靜態部署不需帳號、後端服務或地圖金鑰。

## 本機預覽

此專案使用 `fetch()` 讀取 JSON，請以本機網頁伺服器開啟，不要直接雙擊 `index.html`。例如在專案目錄執行：

```bash
python3 -m http.server 8000
```

再開啟 `http://localhost:8000/`。

## 資料架構

- `data/course.json`：課程、問題與出處。課程 ID 同時用於深層連結、學習紀錄和 `js/atlas.js` 的延伸探索，更新時請保留。
- `data/scripts.json`：30 種文字的書寫原理、例字、讀法、歷史、注意事項和出處。
- `data/genealogy.json`：語言及地區索引，供 `js/families.js` 與 `js/geography.js` 共用。語系樹呈現親緣分類，與文字傳播地圖分開。

- `data/alphabet.json`、`abjad.json`、`abugida.json`：按書寫原理整理的類型資料。
- `data/chinese.json`、`japanese.json`、`korean.json`：特定語言的書寫案例，不與類型並列。
- `data/details/`：地圖國家詳細頁資料。
- `data/history-stories.json`：歷史地圖的路線、步驟、節點、關係類型與參考來源。
- `data/countries.geojson`：歷史地圖的本機世界底圖，取自 Natural Earth 1:110m 公領域資料；僅保留教學地圖所需欄位並將座標約化至小數點後兩位，因此不需地圖 API 或金鑰。來源與使用條款見 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)。
- `data/practice.json`：泰文 44 個輔音、越南文 29 個字母與 6 個聲調示例、日文 92 個基本假名、韓文 24 個基本字母，共 195 個練習項目與 48 個單字。字母與單字的進度依索引儲存，擴充時請加在原項目之後。
- `data/language-features.json`：語系、文字、基本語序、文法性別、詞法輪廓與語言特色比較。

新增資料時，請先判斷內容屬於 typology（書寫原理）、script（文字符號系統）或 orthography（特定語言的書寫規則），避免混用層級。

## 歷史地圖資料原則

歷史頁的實線表示文字譜系，虛線表示借用後改造，點線表示文化環境或並用關係。點線不能解讀為字形直接演變。地圖是教學用簡圖，新增路線時應在 JSON 的 `sources` 欄位附上 Unicode 或其他可查核來源。

## 開放資料、資產與檢查

語系資料取自 Hammarström, Harald, Robert Forkel, Martin Haspelmath & Sebastian Bank. 2026. [Glottolog 5.4](https://doi.org/10.5281/zenodo.24101243)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。節錄 Spoken L1 Language 類別，重組親緣與地區對應，另加部分中文譯名。7,685 筆包含歷史語言，不代表現存語言總數，亦不涵蓋手語和方言。地區關聯不代表人口比例或官方地位。

日常編輯不用重建語系庫。需要重建時，下載 [languages.csv](https://raw.githubusercontent.com/glottolog/glottolog-cldf/v5.4/cldf/languages.csv)、[values.csv](https://raw.githubusercontent.com/glottolog/glottolog-cldf/v5.4/cldf/values.csv) 和 [Natural Earth 國界原始資料](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson) 至專案外，將路徑帶入下方第一行。一般更新只需執行第二行，離線檢查內容、出處欄位、連結、資產與語法。

```bash
python3 tools/build_index.py languages.csv values.csv ne_110m_admin_0_countries.geojson
node tools/check.mjs
```

器物圖像取自大都會藝術博物館公領域館藏，壓縮或局部取景：[泥板](https://www.metmuseum.org/art/collection/search/321878)、[希臘銘文](https://www.metmuseum.org/art/collection/search/252475)、[藍色古蘭經](https://www.metmuseum.org/art/collection/search/454662)、[梁同書書法](https://www.metmuseum.org/art/collection/search/36124)。本機資產附授權：[Leaflet](assets/leaflet-license.txt)、[Noto Serif TC](assets/fonts/serif-license.txt)、[Noto Sans](assets/fonts/noto-sans-license.txt)、[其他書寫系統字型](assets/fonts/rare/LICENSE.txt)。

## 互動練習的限制

描摹畫布支援滑鼠、手指與觸控筆，但不進行手寫辨識或正確度評分。淺灰輪廓與畫面底字由同一字型直接產生，因此不會再以手工 SVG 模擬不相符的筆畫。輪廓只協助觀察與描字，不宣稱是官方筆順；日後只有在取得來源、授權與教育依據都清楚的逐筆資料時，才會加入筆順動畫。越南文使用拉丁字母，因此練習著重基本字母、字母附加符號與聲調記號的組合，不把它描述成具有唯一標準筆順。

發音使用瀏覽器的語音合成功能；自動播放的是字母名稱，例詞可另外手動播放。實際聲音會依裝置已安裝的語音而異，不支援時介面會明確提示。已學字母、已學單字與五題挑戰成績保存在瀏覽器 `localStorage`，不需帳號或後端資料庫；清除瀏覽器資料或改用另一台裝置時不會同步。
