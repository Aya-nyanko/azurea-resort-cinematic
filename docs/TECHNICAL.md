# Technical Specification · Cinematic Experience

[公開サイト](https://aya-nyanko.github.io/azurea-resort-cinematic/) · [GitHubリポジトリ](https://github.com/Aya-nyanko/azurea-resort-cinematic)

## Architecture · システム構成

静的サイト。HTMLの画像とアンカーを基礎に、CSSのstickyステージ、JavaScript、Canvas 2D、同梱のGSAP / ScrollTrigger 3.13.0を追加しています。生成映像の光や材質を保ちつつ、閲覧者が任意の位置に戻れるよう連番を選びました。実行時の動画・音声要素や生成サービスへの通信はありません。

|公開ルートからのパス|役割|
|---|---|
|`index.html`|導入、章リンク、静止画、Canvas|
|`css/style.css`|sticky、UI、レスポンシブ|
|`js/main.js`|ScrollTrigger、章と表示、動きの低減設定|
|`js/scroll-experience.js`|進捗のコマ割り、画像取得と保持、描画|
|`js/vendor/`|GSAPとScrollTrigger|
|`img/`|客室マスター、ロゴ、建築3景、客室・海上の連番|

## Rendering & Motion · 描画と制御

- スクロール進捗を整数のコマ番号へ対応させ、Canvasの `drawImage` で表示。スクロール距離は開始時のステージ高の9.1倍を基準に5,400〜11,600 CSS pxに制限。専用の追従慣性は加えず、章リンクには通常時にブラウザ標準のスムーズスクロールを使用。
- 客室の前進と海上移動は各クリップ内の視点。進捗46〜51%でプール終端と空撮先頭をディゾルブ。終盤は昼・夕・夜の建築静止画のクロスフェード。カメラ停止時は表示コマが固定される。
- 連番は1280×720のWebP、客室120枚・海上72枚。H.264の元映像は24fps。無音版から12fps相当で抽出し、末尾は実フレームを採用。配信画像の合計は24,529,874 B、そのうち連番は22,713,350 B。
- マスター優先表示と連番の先読み。並列読み込み最大4件、保持24枚。開始幅930px以下は3件、14枚。欠損時には近い読込済みコマを描画。DPR上限2、Canvasは最大2560×1440に等比で収める。縦長画面はコマに応じて切り取り位置を変える。

## Verification · 性能と動作

2026年12月13日、macOSのChrome 158.0.8127.108（Playwright、headless、倍率100%）。15ビューポートで320〜2560px幅を確認。390×844ではDPR 3のタッチ模擬も実施。通常テストで画面幅の超過、主要UIの画面外配置、コンソール・HTTPエラーの検出なし。

- 1440×900のローカルHTTPで客室120、海上72を順逆に検証し、計384件すべてで指定コマを確認。位置指定からCanvas描画を観測するまでの中央値は約33ms。入力遅延や表示FPSとは測定対象が異なる。
- 初期取得はHTMLを除く encodedBodySize 約1.15MB。リサイズ対応の最終調整前に行った1440×900のローカル観測。10秒・2.4秒・0.55秒の連続入力で順に192・97・26種類の連番を描画し、いずれも夜景に到達。短い2試行にはキャッシュあり。配信容量や3D版のFPSとの直接比較はできない。
- リサイズ12条件の位置誤差は0.01パーセントポイント以内。1コマ欠損と夜景応答の延期を模擬し、既読込コマから復帰を確認。故障試験で意図した通信エラーは別記録。
- 画像の代替テキスト、キーボード操作できるリンク、選択中の章の通知、`prefers-reduced-motion`、JS無効時の静止画を確認。Safari、Firefox、スマートフォン実機、低速実回線、実利用時のCore Web Vitals、読み上げとWCAG適合、GPU負荷の定量評価は未検証。

## Assets & Rights · 素材と利用条件

- マスター画像はChatGPT生成、連番はGoogle Flowの生成映像から加工。制作用PNG・元動画は別途保管。OpenAIの規約、Google Flowの公開案内と素材台帳を照合。生成元を明記して選別済みの連番・静止画を配信する。[OpenAI利用規約](https://openai.com/policies/row-terms-of-use/) · [Google Flowの公式ヘルプ](https://support.google.com/flow/answer/16935308?hl=en)
- GSAP / ScrollTriggerはヘッダーの著作権表示と公式のStandard Licenseを維持。公式条件ではWebサイトでの実装・利用が許可される。プロジェクト全体の再利用ライセンスは未設定。[GSAP Standard License](https://gsap.com/standard-license)

## Run Locally · 起動方法

制作フォルダでは `website/`、公開構成ではリポジトリルートを開き、`python3 -m http.server 8765 --bind 127.0.0.1` を実行して [ローカルプレビュー](http://127.0.0.1:8765/) を開く。ビルド不要。相対パス構成のため、GitHub Pagesでは `website/` の中身を `index.html` と同じ階層関係でルートへ配置する。
