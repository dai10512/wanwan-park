# 公開（AWS Amplify Hosting）

`public/` のファイルを zip にして、Amplify Hosting に上げる。Git とはつながない（手動デプロイ）。

## 最初の1回だけ

1. AWS アカウントを作る（✅ 2026-12-21 に Organizations で作成）
2. 予算のアラートを作る（例：月 1 ドルを超えたらメール）。Billing → Budgets
3. CLI 用のログインを用意する（IAM Identity Center）。権限は `AdministratorAccess-Amplify` で足りる
4. `aws configure sso --profile wanwan-park` で、プロファイルを作る（✅ 2026-12-21 に登録。対話式なので、Claude Code の外のターミナルで打つ）

## 配信用 ZIP を作る

`python3 scripts/package-site.py` で `tmp/wanwan-park.zip` を作れます。AWS の認証は不要です。ZIP の対象は `public/` 直下のゲーム用 `.mjs` と、HTML・CSS・版番号・Three.js ライセンスです。画像など別形式の素材を追加した場合は `site_files()` にも登録してください。

## 家族で利用する

初回は下のコマンドでアプリとブランチを作ります。保護が未設定なら、ゲームをアップロードする前に止まります。

1. AWS Amplify Hosting の `wanwan-park` を開き、**Hosting → Access control → Manage access** を選びます。
2. **Manage access for all branches** を有効にし、家族で使うユーザー名とパスワードを設定して保存します。
3. 同じコマンドをもう一度実行します。表示された URL をプライベートブラウズで開き、家族用の認証情報でゲームを開始できることを確かめます。

このスクリプトは `aws amplify` を使います。画面の設定手順は [AWS Amplify Hosting の公式ガイド](https://docs.aws.amazon.com/amplify/hosting/userguide/access-control.html) にあります。

## 公開する

```sh
AWS_PROFILE=wanwan-park scripts/deploy-amplify.sh
```

- 最初の実行で、アプリ `wanwan-park` とブランチ `main` を作る。2回目からは新しい版を上げるだけ
- 配信ジョブの完了を待ち、トップページ・ゲーム本体・版番号へのパスワードなしのアクセスにすべて HTTP 401 が返ったら家族用 URL を表示する
- 地域は東京（`ap-northeast-1`）。変えるときは `AWS_REGION` を付ける
- 版を上げたら `public/version.txt` も書き換える。開いている画面が、おさんぽ中の落ち着いたときに読み直す（公開先では1分おきに確認）

## 公開したあとに確かめること

- `.mjs` が JavaScript として届いているか（ブラウザの開発ツールでエラーが出ていないか）
- ずかん・記録は端末ごとに残る（localStorage）。公開先を変えると引き継がれない

## やめるとき

```sh
aws amplify delete-app --app-id <アプリID> --region ap-northeast-1
```
