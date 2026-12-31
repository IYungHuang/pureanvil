# EP.15《The Wisdom Table》A/B 實測紀錄（2026-12-21，N=1）

- 同一題：I'm 45 and thinking about quitting a stable job to start something of my own. How do I know if it's courage or just running away?
- 同三位：Marcus Aurelius / A hospice nurse / Hannah Arendt
- 只跑主回合（未按 Sum up / Tell me more）

| | A：預設網址 | B：`?model=sonnet` |
| :--- | :--- | :--- |
| 實際送出模型（攔截請求） | `claude-haiku-5-5`（1 次，無降級） | `claude-sonnet-4-6`（1 次） |
| 完成時間（約） | 6.5 秒 | 14.8 秒 |
| 字數 | 2,807 字元 | 2,815 字元 |
| 人物互相回應 | 0 次（三人各自回答） | 1 次（Arendt：「Marcus is right that…」） |
| 具體可做的建議 | 護理師給出練習：寫下留下來五年後的樣子 | 偏觀點，少具體練習 |

觀察（編輯判斷，非統計）：兩邊品質都好、長度相同。Sonnet 慢約 2.3 倍，換來一次人物之間的接話；Haiku 反而有一條更具體的建議。

- 原始輸出：`A/result.json`、`B/result.json`；截圖：`A/frames/`、`B/frames/`
- 注意：網站署名為「— Paul」，與 backlog 原寫「Peter Mandelstein」不符，需更正。
