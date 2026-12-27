<img src="public/favicon.svg" width="96" align="right" alt="">

# わんわんパーク

子ども向けの 3D ブラウザゲームです。自分の犬と公園で遊び、ごほうびの「ほね」で犬に服を着せられます。ビルド工程のない素の ES モジュールと Three.js だけで作っています。

**▶ 遊ぶ：<https://wanwan-park.amplify.app/>**（ブラウザですぐ遊べます。パソコン・スマホ対応。main にマージすると自動で更新）

![おさんぽの画面](docs/screenshot.png)

## 遊び方・特徴

画面上のボタンか、キーボードで操作します（全画面にキー操作あり）。

スマホでは、丸いわっか（スティック）を押したまま指をずらして好きな向き（ななめも）に歩きます。わっかは縦持ちでは下の真ん中、横持ちでは左下にあり、そのまわり（ボタンより左の下のあたり）のどこを押しても、わっかが指の下に来ます。おさんぽ中は、右下の丸い「≡」ボタン（3本線）を押すと、ほねの数・メニュー・ラジコン・たからさがしが上に並びます（パソコンでは、メニューとほねは上、ラジコンとたからさがしは右下のまま）。場所の移動（プール・ごはん・おさんぽ・うみ）、ずかん、きせかえ、おもちゃは「メニュー」にまとめています（キーボードでは M）。プールとごはんからは、左上の「もどる」（キーボードでは Esc）でおさんぽに戻ります。

キーの表示には、ひらがなの読み（R なら「あーる」）を小さく添えています。

| あそび | 内容 |
|---|---|
| プール | キーボードのキーを順に押して、15 秒でゴールを目指す犬のレース。スマホでは、画面のキーボードを指で押す。相手の速さは勝ち負けに合わせて変わる |
| ごはん | おやつをあげる（ほねがもらえるのは 1 日 3 回まで） |
| おさんぽ | 公園を歩く。ボール投げ（地面をクリック・タップ）、うんちの片づけ、たからさがし、ラジコン（犬が追いかける） |
| うみ | 公園のすぐ裏の砂浜。柵の切れ目から小道を歩いて行ける（メニューの「うみ」でひと飛びもできる）。波打ちぎわのゴミ（ボトル・カン・ふくろ）を拾うとほねがもらえ、ぜんぶ拾うとおまけ。しばらくすると波がまた運んでくる。海の家のカフェに寄ると、ひとやすみ |
| みんなで ビーチクリーン | カフェの海側の みどりの輪に入ると、まとめ役が流れを説明する。トングとふくろを持って大学生5人と3分のゴミ拾い。分別して、みどりの輪に集まったら「3・2・1」で自撮り。とれた写真を見て解散。さいごまでいっしょならほねとシールがもらえる。ひとりのゴミ拾いはいつでもできる |
| 3D プリンター | うみで拾ったゴミが材料（♻️）になり、公園と砂浜のあいだの「おもちゃこうぼう」（ただで入れるお店）の中にある 3D プリンターで犬のおもちゃ（フリスビー・ドーナツ・おさかな・アヒル・ロケット・きょうりゅう）を作れる。1 層ずつできていくところを眺め、できたおもちゃはボールの代わりに投げられる |
| おもちゃばこ | 投げるおもちゃを選ぶ（メニューの「おもちゃ」、キーボードでは O） |
| ずかん | たからものや「できた」を集めるシール帳。結果は localStorage に保存 |
| きせかえ | ほねで帽子・首まわり・服を買って着せ替え。服はプール・ごはん・おさんぽの 3 場面の犬に反映 |

- 画面の文字はひらがな・カタカナ中心
- 効果音（吠え声）は Web Audio でコードから合成。外部の音声・画像ファイルはなし
- 動きを減らす設定（`prefers-reduced-motion`）に対応

## 技術的な工夫

- **ビルドなし**：`public/` の ES モジュールを、同梱の Three.js（`three.mjs`）でそのままブラウザが読む。バンドラーも依存管理も要らない
- **3D モデルをコードとして生成**：ラジコンカー（`rc-car.mjs`）は、別リポジトリ [3d-toys](https://github.com/dai10512/3d-toys) の `toy.glb` から生成した JS モジュール。同じおもちゃを 3D プリントでも作れる
- **版が変わると自動で読み直し**：`version.txt` を見張り（手元は 2 秒、公開先は 1 分おき）、おさんぽ中の落ち着いたとき（ずかんを閉じ、たからさがしの途中でない）だけ再読み込みするので、レースや食事を中断しない
- **公開**：AWS Amplify（`aws amplifygen3`）で配信。デプロイスクリプトは、検査を通ったゲーム用ファイルだけを上げる（[docs/deploy.md](docs/deploy.md)）。モジュールと CSS は中身のハッシュ名のフォルダ（`v/<hash>/`）に置き、CDN に古いファイルが残っても新しい index.html と混ざらないようにしている
- **main にマージで自動公開**：GitHub Actions がテストのあと同じスクリプトで公開する。AWS の鍵は置かず OIDC で一時的な権限をもらう
- **テスト**：DOM と WebGL の偽物でゲーム本体を Node 上で動かすテスト。ランダム要素は種を固定でき、失敗した乱数は `PARK_SEED` で再現できる。配信 ZIP に秘密ファイルが入らないことも検査

## 動かし方

```sh
python3 server.py
```

<http://127.0.0.1:8765> を開きます（Python 3 だけで動きます）。

## テスト

```sh
node tests/park.mjs
node tests/park.mjs --tap
node tests/park.mjs --guide
node tests/park.mjs --slow
node tests/wardrobe.mjs
node tests/cleanup.mjs
node tests/beach.mjs
node tests/crew.mjs
node tests/printer.mjs
node tests/menu.mjs
python3 -m unittest tests/deploy.py
```

## 構成

| パス | 内容 |
|---|---|
| `public/index.html`, `park.css` | 画面とスタイル |
| `public/pool.mjs` | 入口。プール・ごはん、全体の制御 |
| `public/walk.mjs` | おさんぽ（ボール投げ、ラジコン、たからさがしなど） |
| `public/rc-car.mjs` | ラジコンカーの 3D モデル（生成物） |
| `public/fetch.mjs`, `race.mjs`, `garden.mjs`, `cleanup.mjs`, `beach.mjs`, `crew.mjs` | 各あそびのロジック |
| `public/photo.mjs` | ビーチクリーンの自撮り（スマホの位置から場面を描いて表示） |
| `public/toys.mjs`, `printer.mjs` | おもちゃと材料（localStorage）・選ぶ画面、おもちゃこうぼう（お店の建物）と 3D プリンター |
| `public/treasure.mjs` | ずかん（localStorage） |
| `public/wardrobe.mjs`, `wallet.mjs`, `rewards.mjs` | きせかえ、ほね（通貨）、ごほうびの演出 |
| `public/menu.mjs` | 左上のメニュー（開け閉めとキー操作） |
| `public/live.mjs` | 版が変わったときの自動読み直し |
| `public/three.mjs` | Three.js（同梱） |
| `server.py` | ローカル用の静的サーバー |
| `scripts/` | 配信用 ZIP の作成、Amplify へのデプロイ |
| `.github/workflows/`, `infra/` | テストと自動公開、GitHub 用の AWS ロール（CloudFormation） |
| `tests/` | テスト |
| `docs/` | デプロイ手順、企画書 |

## 技術

JavaScript（ES modules）、Three.js、HTML / CSS、Web Audio、localStorage、Python（ローカルサーバー・テスト）、AWS Amplify

## ライセンス

[MIT License](LICENSE)。ただし `public/three.mjs` は Three.js で、Three.js 自身の MIT ライセンスに従います（[public/THREE-LICENSE.txt](public/THREE-LICENSE.txt)）。
