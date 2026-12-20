# 企画書：おしごと と きせかえ（ほね🦴）

わんわんパークに、遊ぶと「ほね🦴」がもらえて、ほねで犬の服を買って着せられる仕組みを足す。
この文書だけ読めば実装できるように、今のコード（2026-12-20、コミット `2f55f14` の時点）のファイル名・関数・保存キーに合わせて書いている。

## 0. まず知っておくこと（今のコードの決まり）

- ビルドはない。`public/` の ES モジュールと、同梱の Three.js（`public/three.mjs`）だけで動く。外部のライブラリ・画像・フォントは足さない
- 画面の入口は `public/pool.mjs`。犬を作る `makeDog(lane,coat,ear,collar,world)` もここにある
  - `coat===fur`（`0xe48a33`）で作った犬が「この子の犬」。毛の色（`look.coat`/`look.ear`）と、ずかんの おうかん（`treasure.mjs` の `crown()`）は、この犬だけに付く
  - この子の犬は3か所で作られる：プールの `player`（`pool.mjs`）、おさんぽの `dogPose`（`walk.mjs` 116行目）、ごはんの犬（`garden.mjs` 21行目）。服も、この3つ全部に付ける
  - `makeDog` は `parts={dog,head,legs,eyes,tail,tongue}` を返す（おひるね・しゃがむ動きが `head.position`・`dog.scale`・`dog.rotation` を動かす）
- `pool.mjs` は、HTML の要素をタグ名で拾っている：`querySelector('span')`（ヒント）、`'div'`（進みぐあいのバー）、`querySelectorAll('i')`（レースの印）、`'section b'`、`'time'`、`'output'`。**新しく足す HTML には `span`・`div`・`i`・`b`・`section`・`time`・`output` を使わない**（`#bar` は `header` より前にあるので、特に `#bar` の中では使うと壊れる）。`strong`・`p`・`ul`/`li`・`nav`・`button`・`kbd`・`canvas`・`em`・`h2` は使ってよい
- 全体の CSS に `canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}` と `button{width:74%;height:74px;...}` がある。ダイアログの中の canvas とボタンは、id で上書きする（`#closeBook` と同じやり方）
- テスト `tests/park.mjs` は、`pool.mjs` の文字列を書き換えて読み込み、DOM と renderer を偽物にしている
  - renderer は `'new T.WebGLRenderer({antialias:true})'` を `fake` に `replace`（1回だけ）している
  - 偽の要素 `el()` が持つのは `addEventListener, dataset, children, replaceChildren, offsetHeight, classList, style, append, setAttribute, removeAttribute, before, prepend, getContext` だけ。`querySelector`・`showModal`・`focus` などは無い。新しいコードは、偽の要素でも落ちないようにするか、`el()` に足りないものを足す
- 保存は `localStorage`。今あるキーは次の5つで、**中身も名前も変えない**：`wanwan-park-dog-v1`（毛の色と名前）、`wanwan-park-best-v1`（レースのいちばん）、`wanwan-park-stickers-v1`（ずかん）、`dog-sound`（おと）、sessionStorage の `wanwan-updated`
- 保存の読み書きは、今のコードと同じく `try{...}catch{}` で包む（`localStorage` が使えない環境でも遊べるように）
- 画面の文字は、今と同じく漢字を使わない（ひらがな・カタカナ）

## 1. お金「ほね🦴」：`public/wallet.mjs`（新規）

### 公開するもの

| 名前 | 中身 |
|---|---|
| `bones()` | 今の ほね の数（0以上の整数） |
| `earn(n)` | ほね を `n` ふやして保存し、`#bones` の表示を直す。新しい数を返す |
| `spend(n)` | 足りれば `n` へらして保存し `true`。足りなければ何もせず `false`。**へるのは服を買うときだけ** |
| `PAY` | ほうびの数をまとめた定数（下の2章） |
| `mealPaid()` | きょうの ごはん の ほうびを払ってよければ数えて `true`、3回目を超えたら `false`（2章） |

### 保存：`wanwan-park-wallet-v1`

```json
{"bones":12,"meals":{"day":"2026-12-20","count":2}}
```

- `day` は端末の日付（ローカル時刻の `YYYY-MM-DD`）。日付が変われば `count` は 0 から数え直す
- 読めない・形が違う・`bones` が負や整数でない、などの壊れた値は `{"bones":0,"meals":{"day":"","count":0}}` に戻す
- 時間で減る、失敗で減る、などの「へる仕組み」は作らない

### 表示：上のバー `#bar`

- `#sound` の前に `<strong id="bones">🦴 0</strong>` を置く。おさんぽ・プール・ごはん のどこでも常に出す
- ふえたら `#bones` を少し はねさせる（CSS のアニメーション。`prefers-reduced-motion: reduce` では はねない）

## 2. おしごと（今の遊びに ほうび を付ける）

数は `wallet.mjs` の `PAY` にまとめ、ほかのファイルに数字を直接書かない。

```js
export const PAY={poop:2,treasure:3,race:[5,3,1],best:3,meal:1,mealsPerDay:3}
```

| おしごと | ほね | 払う場所（今のコード） |
|---|---|---|
| うんちひろい | +2 | `public/cleanup.mjs` の `update()` で、うんちを拾って `reward.correct()` を呼ぶところ |
| たからさがし（1こ みつける） | +3 | `public/treasure.mjs` の `update()` で、`collect(item.id)` と `reward.correct()` を呼ぶところ（地面の5この たからだけ。ずかんのシールの `fetch`・`food`・`pool` には付けない） |
| プールレース 完走 | 1い +5 / 2い +3 / 3い +1 | `pool.mjs` のレースが終わるところ（`const rank=place(rivals)` のあと）。`PAY.race[rank-1]` |
| ベスト更新 | +3 | 同じ場所の `if(elapsed<best)` の中。**前の記録があるときだけ**（画面に「しんきろく！」が出るときと同じ条件。初めての完走は更新に数えない） |
| ごはん（まんぷく） | +1（1日3回まで） | `pool.mjs` の ごはん が終わるところ（`if(hits===park.goal)` の中）。`mealPaid()` が `true` のときだけ |

- もらったことが分かるように、その場の文に `　🦴+2` のように添える
  - うんち・たから：`say()` の文の後ろ（例：`✨ きれいに なったよ！　🦴+2`）
  - レース・ごはん：結果のヒント（`hint.textContent`）の後ろ
- `cleanup.mjs` は `tests/cleanup.mjs` で単体でも読み込まれる。`wallet.mjs` を import してよいが、`localStorage` が無くても落ちないこと（`tests/cleanup.mjs` はそのまま通ること）

## 3. ふく：`public/wardrobe.mjs`（新規）

### 服の一覧 `CLOTHES`

```js
export const CLOTHES=[{id,name,slot,price,build}, ...]
```

- `slot` は `'head'`（あたま）・`'body'`（からだ）・`'neck'`（くび）のどれか。場所ごとに1つだけ着られる
- `build(group,{mesh,oval})` は、渡された `THREE.Group` に服の形を足す。形は Three.js の基本の図形（`BoxGeometry`・`SphereGeometry`・`CylinderGeometry`・`ConeGeometry`・`TorusGeometry` など）だけで作る。画像・テクスチャは使わない
- 色は数値で直接渡す（`pool.mjs` の `mesh`/`oval` が色ごとに材質を共有する）。**`look.coat`・`look.ear` は使わない**。毛の色を C で変えても、服の色は変わらない

| id | なまえ | 場所 | ほね | 形の目安 |
|---|---|---|---|---|
| `ribbon` | リボン | head | 3 | 耳の付け根に、ももいろの だ円2つ＋まん中の玉 |
| `redcap` | あかいぼうし | head | 5 | 頭の上に、赤い つば（平たい円柱）と だ円の山 |
| `crown` | おうかん | head | 20 | `treasure.mjs` の `crown()` と同じ形（円柱＋とがり6つ＋赤い玉） |
| `bandana` | バンダナ | neck | 4 | くびわの前に、水色の三角（`ConeGeometry` を平たく） |
| `bowtie` | ちょうネクタイ | neck | 6 | くびわの前に、こんの だ円2つ＋まん中の玉 |
| `bell` | すずのくびわ | neck | 8 | くびわより少し太い輪（`TorusGeometry`）＋金色の すず |
| `tshirt` | ティーシャツ | body | 8 | 胴より少し大きい だ円（水色）。足は出す |
| `raincoat` | かっぱ | body | 10 | 黄色の だ円＋背中に フード |
| `sweater` | セーター | body | 12 | 赤い だ円＋白い しま2本 |
| `cape` | ヒーローマント | body | 15 | 背中に、赤い平たい箱を少し傾けて |

### 犬への付け方

- `wardrobe.mjs` が `dress(parts)` を公開し、`pool.mjs` の `makeDog` の中で、`coat===fur` のとき（おうかんを付けている行の近く）に呼ぶ。登録した犬（プール・おさんぽ・ごはん・下のプレビュー）は全部、着ている服が変わると作り直す（`treasure.mjs` の `crowns` 配列と同じ考え方）
- あたまの服は `parts.head` の子に、からだ・くびの服は `parts.dog` の子にする。親の動きにそのままついていくので、ジャンプ・おひるね・しゃがむ動き（`walk.mjs` の `curl`・`squat`）でも ずれない。服だけを毎フレーム動かす処理は書かない
- おさんぽの犬は `dog.scale.setScalar(.75)` されているが、子にすれば一緒に縮む
- ずかんの おうかん（`crown()`）との関係：**あたまに服を着ているあいだは、ずかんの おうかんを隠す**。何も着ていなければ今までどおり出す。`treasure.mjs` の `hat.visible=...` の条件に「あたまが空」を足す

### 保存：`wanwan-park-wardrobe-v1`

```json
{"owned":["ribbon","tshirt"],"wearing":{"head":"ribbon","body":null,"neck":null}}
```

- 読めない・形が違う値は `{"owned":[],"wearing":{"head":null,"body":null,"neck":null}}` に戻す
- `owned` にない id、`CLOTHES` にない id、場所の合わない id は、読み込むときに捨てる（例：`wearing.head` に `tshirt` が入っていたら `null`）

## 4. きせかえ画面

### 入口

- `#bar` の `#book`（ずかん）のすぐ右に `<button id="dress"><kbd>K</kbd> 👕 きせかえ</button>`。`#book` と同じく、おさんぽ中だけ出す（CSS の `#book` の行に `#dress` を足す）
- キー K（`pool.mjs` の `keydown` の `if(walking){...}` の中。`KeyZ` の隣）。プール・ごはんでは開かない（プールは英字キーで遊ぶので、K を奪わない）
- `#walkPad` のキーの案内に `<kbd>K</kbd> きせかえ` を足す（`<kbd>O</kbd> おひるね` のあと）

### 開いているあいだ

- `<dialog id="closet">` を `#album` のあとに置き、`showModal()` で開く。見た目は ずかん（`#album`）にそろえる（白いふち・角丸・クリーム色・うしろをぼかす）
- 開いているあいだ、犬は歩かない・キーで動かない。`treasure.mjs` の `get paused()` を `album.open` または `#closet` が開いている、に広げる（`walk.mjs` と `pool.mjs` は `hunt.paused` を見て止まる）
- `live.mjs` の `calm()` に「`#closet` が開いていない」を足す（開いているあいだは再読み込みしない）

### 中身

- 上：見出し「きせかえ」と、今の ほね の数
- 場所のタブ：あたま／からだ／くび（`<nav id="slots">` の中の `button`）
- 回る犬のプレビュー：`<canvas id="closetView">`。この子の犬（今の毛の色）がゆっくり回り、選んでいる服を「ためし着」で着ている
- カード：選んだ場所の服を `<ul id="clothes">` の `li` で並べる。各カードに、なまえ・ほね の数・状態を出す
  - 状態：`かえる`／`あと🦴3`（足りない数）／`もってる`／`きてる`
- 下：`<button id="closeCloset"><kbd>K</kbd> とじる</button>`

### プレビューの描き方（テストのための決まり）

- 開いているあいだ、`pool.mjs` のメインのループは今の ずかん と同じく止まる（`if(stroll.hunt.paused)return`）。止める前に、プレビューだけ描く
- プレビュー用の `WebGLRenderer` は **`pool.mjs` で作って `wardrobe.mjs` に渡す**（`wardrobe.mjs` の中で `new` しない）。`tests/park.mjs` は `pool.mjs` の文字列を置き換えて renderer を偽物にしているので、`'new T.WebGLRenderer({antialias:true})'` と同じ書き方にし、テスト側の `.replace(` を `.replaceAll(` に変える。偽の renderer に足りないメソッドがあれば `fake` に足す
- 初めて開いたときに作る（最初の読み込みを重くしない）
- プレビューの犬は `makeDog(0,fur,0x994320,red,プレビュー用のシーン)` で作る。毎フレーム `animate(10,0,t,dt)` のあとに位置と回転を上書きする

### 操作（キーボードだけで全部できる。マウス・タッチでも同じことができる）

| キー | すること |
|---|---|
| ↑ ↓ | 場所のタブを変える（あたま→からだ→くび） |
| ← → | カードを選ぶ。選んだ服を、プレビューで ためし着する（本当の犬には着せない） |
| Enter / スペース | 選んだカードで：買える→「かう？」の確認を出す／持っている→きる／着ている→ぬぐ／足りない→何もしない（カードを小さく ゆらす） |
| 確認中の Enter / スペース | 買う（`spend(price)`）。買ったら、すぐ着る |
| 確認中の Esc | 確認をやめる（画面は閉じない） |
| K / Esc（確認中でないとき） | とじる。ためし着は戻し、着ているものだけが残る |

- 確認は1回だけ：「🦴5 で かう？ Enter かう／Esc やめる」
- Esc は `dialog` の `cancel` イベントで受け、確認中なら `preventDefault()` して確認だけ閉じる
- 数字キー（1/2/3・0）は、開いているあいだは画面を変えない（今の ずかん と同じ）

### シール「おしゃれ」

- 初めて服を買ったら、ずかんに「おしゃれ」のシールを足す
- `treasure.mjs` の `items` の最後に `['fashion','👕','おしゃれ','ふくを かってみよう']` を足し、`collect('fashion')` で集める（座標なし。地面には出ない）
- **おうかんの条件は、今の8こ のまま**にする。`found.size===items.length` を使っている所（`crown()`・`refresh()`・`collect()`）は、`fashion` を除いた数で比べる。すでに おうかんを もらった子が失わないため
- ずかんの数の表示は `ずかん 0 / 9` になる

## 5. 受け入れ条件

- [ ] 再読み込みしても、ほね の数・持っている服・着ている服が残る
- [ ] 壊れた保存値（`wanwan-park-wallet-v1`・`wanwan-park-wardrobe-v1` に `"abc"`・`null`・負の数など）で開いても落ちず、初期の値で始まる
- [ ] 今ある保存キー（0章の5つ）の中身が変わらない
- [ ] 画面の文字に漢字がない（ひらがな・カタカナ・数字・絵文字だけ）
- [ ] 毛の色を C で変えても、服の色は変わらない
- [ ] ジャンプ（スペース）・おひるね（O）・うんちの しゃがみ のあいだ、服が体から離れない
- [ ] きせかえ画面を、キーボードだけで開く→選ぶ→ためし着→買う→きる→ぬぐ→とじる ができる
- [ ] 既存のテストが全部通る
  - `node tests/park.mjs`
  - `node tests/park.mjs --tap`
  - `node tests/park.mjs --guide`
  - `node tests/cleanup.mjs`
- [ ] `tests/wardrobe.mjs` を足して通る。少なくとも次を確かめる
  - `earn`・`spend`（足りないと `false` で減らない）・保存の中身
  - ごはん の ほうびが1日3回で止まり、日付が変わると戻る
  - 壊れた保存値が初期化される（両方のキー）
  - `CLOTHES` が10こ、id が重ならない、`slot` が3種類のどれか、`price` が表のとおり、`name` に漢字がない
  - 同じ場所に2つ着られない、持っていない服は着られない
  - `dress(parts)` で付けた服の親が、あたまは `parts.head`、ほかは `parts.dog`
  - `tests/park.mjs` に `console.log('wardrobe keys OK')` の区切りを足し、K で開く→買う→きる→とじる をキーだけで通す（ほね は `localStorage` の偽物に先に入れておく）
- [ ] 1440×900 と 1024×700 で、おさんぽ画面（上のバー・下のキーの案内）と、きせかえ画面を開いたところが重ならない。上のバーが1行に収まる
- [ ] `public/version.txt` を新しい値に変える（例：`2026-12-xx kisekae`）。開いている画面が、おさんぽ中の落ち着いたときに読み直す

## 6. やらないこと

- ほね が へる仕組み（時間・失敗・ペナルティ）。へるのは服を買うときだけ
- 本物のお金・課金・広告
- 外部の画像・フォント・ライブラリ・通信
- 公開（デプロイ）。`scripts/deploy-amplify.sh` は動かさない
- 今ある遊び（レースの速さ・ごはんの数・たからの場所）の調整
