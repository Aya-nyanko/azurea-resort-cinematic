# AZURÉA — Cinematic Experience

**Research & Development / Experimental Prototype / Work in Progress**

AZURÉAは、ドバイの海辺に架空の高級リゾートを構想したAya Web Creatorの自主制作です。架空ブランドのための研究開発であり、実在ホテルの公式サイトや受注商用案件には該当しません。

## Concept · コンセプト

“Beyond the Horizon.” を軸に、明るいアイボリーの客室とターコイズの水面をつなぎます。滞在の価値を説明文で先に伝えるより、窓越しに見えるプールへ歩き、海上からホテル群へ視点を移す体験を重視しました。昼、夕暮れ、夜の建築を最後に見せ、同じ場所の光の違いで締めくくります。

## Experience · 実装概要

- HTML、CSS、JavaScript、Canvas 2D、GSAP / ScrollTriggerで、客室120枚・海上72枚のWebPをスクロール位置に同期。
- 章リンク、逆方向のスクロール、場面間のディゾルブ、幅に応じた画面の切り取り、動きの低減設定に対応。
- ChatGPTで制作したマスター画像を構図と光の基準に使い、Google Flowで生成した映像を連番に加工。ブラウザでは配信用の静止画と連番を使います。

## Status · 制作状況

ローカル試作を検証済み。客室中盤の映像にある二重像と、プールから空撮への視点差は改良対象です。公開サイトはGitHub Pagesで閲覧できます。

- [公開サイト](https://aya-nyanko.github.io/azurea-resort-cinematic/) · [GitHubリポジトリ](https://github.com/Aya-nyanko/azurea-resort-cinematic)
- 関連作品 [AZURÉA — Real-time 3D Experiment](https://aya-nyanko.github.io/azurea-resort-3d/) · [GitHubリポジトリ](https://github.com/Aya-nyanko/azurea-resort-3d)

[TECHNICAL · 技術仕様](docs/TECHNICAL.md) · [DEVELOPMENT · 制作記録](docs/DEVELOPMENT.md)

**制作　Aya Web Creator**

## Usage · 利用条件

本リポジトリの公開は、AI生成画像・映像由来の画像、AZURÉAのオリジナルデザイン、独自コードについて、無条件の二次利用・改変・再配布を許諾するものではありません。法令上の権利、GitHubの利用規約に基づく閲覧・フォーク、第三者ライセンスで明示的に認められる利用は、それぞれの条件に従います。同梱の第三者素材・ライブラリには個別のライセンスが優先します。適用条件は技術仕様を参照してください。

[GitHub利用規約](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#d-user-generated-content)
