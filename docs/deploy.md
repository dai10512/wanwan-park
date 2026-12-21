# 公開（AWS Amplify）

`public/` のゲーム用ファイルだけを、新しい AWS Amplify（`aws amplifygen3`）で公開する。Git とはつながない。

だれでも開ける形で公開する（ログインなし）。ずかん・記録は端末ごとに残る（localStorage）ので、サーバー側に保存するものはない。無料の Basic プランで足りる。

## 最初の1回だけ

1. AWS アカウントを作る（✅ 2026-12-21 に Organizations で作成）
2. 予算のアラートを作る（例：月 1 ドルを超えたらメール）。Billing → Budgets
3. `aws configure sso --profile wanwan-park` で、プロファイルを作る（✅ 2026-12-21 に登録。対話式なので、Claude Code の外のターミナルで打つ）
4. AWS CLI v2 を最新にする。`aws amplifygen3 help` が `invalid choice` になるなら古い（[インストール手順](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)）

## 公開する

```sh
AWS_PROFILE=wanwan-park scripts/deploy-amplify.sh
```

- 最初の実行で、アプリ `wanwan-park` ができる。2回目からは新しい版を上げるだけ
- 上げるのは `scripts/package-site.py` が選んだファイルだけ（`.mjs`・HTML・CSS・版番号・アイコン・Three.js ライセンス）。別形式の素材を足したら `site_files()` にも登録する
- 完了まで待ち、URL（`Visit:`）を表示する。失敗したら 0 以外で終わる
- 既定は `production` 環境・東京（`ap-northeast-1`）。変えるときは `ENVIRONMENT`・`AWS_REGION` を付ける
- 版を上げたら `public/version.txt` も書き換える。開いている画面が、おさんぽ中の落ち着いたときに読み直す（公開先では1分おきに確認）

## 公開したあとに確かめること

- `.mjs` が JavaScript として届いているか（ブラウザの開発ツールでエラーが出ていないか）
- ずかん・記録は端末ごとに残る（localStorage）。公開先を変えると引き継がれない

## 見る人を絞りたくなったら

新しい Amplify に共有パスワードはない。IAM Identity Center か OIDC でのログインになる（[Access control](https://docs.aws.amazon.com/amplify/latest/userguide/access-control.html)）。

## やめるとき

```sh
aws amplifygen3 app delete --app wanwan-park --yes
```
