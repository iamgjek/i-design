# 網站自動巡檢匯入人工網站健檢

使用內部案件資料夾，檔案不要加入 Git。版本為 `i-design.checkup/v1`。每個 section 提供方法、結果和限制，每個 check 提供項目編號、來源網址、觀察狀態和原報告摘錄。startedAt 為巡檢開始時間，正式佇列使用排隊時間。widths 是實際取得結果的視窗寬度，responseMs 為 HTTP 取樣，非完整載入時間。

## 匯出

正式環境已設定 CHECKUP_INTERNAL_JSON 為字串 true，其他環境預設關閉。啟用後，僅直接寄到客服信箱的完整報告會附 checkup.v1.json。一般收件人、客服 BCC、驗證信與失敗通知不附檔。未增加公開 API 或延長資料保存時間。既有已清除原始資料的報告無法回填。

本機可用以下命令。input.json 包含 startedAt（含時區的 ISO 日期時間）、environment（測試環境）和 result（傳給 report 的原始巡檢物件）。摘要與網頁標題有可能包含個資，分享前須檢視。

```sh
node scripts/export-checkup.mjs input.json checkup.json
```

## 匯入

匯入器使用 Python 3.12 與 PyYAML。技能目錄中的 scripts/import_checkup.py 和專案同名檔案功能相同。

```sh
skill="$HOME/.agents/skills/website-healthcheck-client"
"$skill/.venv/bin/python" "$skill/scripts/import_checkup.py" checkup.json evidence.yaml --page https://example.org/
```

--page 必須是最終網址。要合併既有案件，先在案件 YAML 設定 checkup_page，再加 --case case.yaml。輸出必須是新檔。只在自行執行且核對過的量測加 --direct，否則 A 降為 B。C 為推論，D 保留為未驗證。A 僅指抽查到的狀態，不代表報告建議或商業影響已證實。sources 的網頁摘錄一律視為不受信任文字。人工確認營運目標、優先順序及可見範圍後才產生客戶文件。

在專案根目錄執行 `npm run check` 及 `"$skill/.venv/bin/python" -B -m unittest discover -s tests -p test_checkup_import.py`。
