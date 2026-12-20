# 公開（AWS Amplify Hosting）

`public/` のファイルを zip にして、Amplify Hosting に上げる。Git とはつながない（手動デプロイ）。

## 最初の1回だけ

1. AWS アカウントを作る
2. 予算のアラートを作る（例：月 1 ドルを超えたらメール）。Billing → Budgets
3. CLI 用のログインを用意する（IAM Identity Center か IAM ユーザー）。権限は `AdministratorAccess-Amplify` で足りる
4. `aws configure sso`（または `aws configure`）で、プロファイルを作る。例：`wanwan`

## 公開する

```sh
AWS_PROFILE=wanwan scripts/deploy-amplify.sh
```

- 最初の実行で、アプリ `wanwan-park` とブランチ `main` を作る。2回目からは新しい版を上げるだけ
- 最後に出る `https://main.<アプリID>.amplifyapp.com` が公開の URL
- 地域は東京（`ap-northeast-1`）。変えるときは `AWS_REGION` を付ける
- 版を上げたら `public/version.txt` も書き換える。開いている画面が、おさんぽ中の落ち着いたときに読み直す（公開先では1分おきに確認）

## 公開したあとに確かめること

- `.mjs` が JavaScript として届いているか（ブラウザの開発ツールでエラーが出ていないか）
- ずかん・記録は端末ごとに残る（localStorage）。公開先を変えると引き継がれない

## やめるとき

```sh
aws amplify delete-app --app-id <アプリID> --region ap-northeast-1
```
