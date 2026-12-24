# 公開（AWS Amplify）

`public/` のゲーム用ファイルだけを、新しい AWS Amplify（`aws amplifygen3`）で公開する。Git とはつながない。

`main` にマージすると、GitHub Actions がテストのあとに同じスクリプトで自動公開する（下の「自動公開」）。手元からの公開もこれまでどおりできる。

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

## 自動公開（main にマージしたら公開）

`.github/workflows/deploy.yml` が、プルリクエストではテストだけ、`main` への push（マージ）ではテストのあとに `scripts/deploy-amplify.sh` を実行する。AWS の鍵は GitHub に置かず、GitHub の OIDC で一時的な権限をもらう。リポジトリ変数 `AWS_ROLE_ARN` が無いあいだは、公開の段は飛ばしてテストだけ動く。

公開のたびに `version.txt` を「日付 + コミット」に書き換えるので、開いている画面は落ち着いたときに読み直す。

### 最初の1回だけ（IAM を作れるログインで。例：`AWS_PROFILE=wanwan-park`）

```sh
# 1. GitHub の OIDC プロバイダーがもうあるか見る（あれば 2 で CreateOidcProvider=false を足す）
aws iam list-open-id-connect-providers

# 2. GitHub 用のロールを作る（main ブランチだけが使え、wanwan-park の production への公開だけができる）
aws cloudformation deploy --region ap-northeast-1 \
  --template-file infra/github-deploy-role.yaml \
  --stack-name wanwan-park-github-deploy \
  --capabilities CAPABILITY_NAMED_IAM

# 3. ロールの ARN を GitHub のリポジトリ変数に入れる
arn=$(aws cloudformation describe-stacks --region ap-northeast-1 --stack-name wanwan-park-github-deploy \
  --query "Stacks[0].Outputs[?OutputKey=='RoleArn'].OutputValue" --output text)
gh variable set AWS_ROLE_ARN --repo dai10512/wanwan-park --body "$arn"
```

このリポジトリは GitHub の「変わらない subject」（`use_immutable_subject`）を使っていて、OIDC の `sub` が `repo:dai10512@38497198/wanwan-park@1503955158:ref:refs/heads/main` のように ID 入りになる。テンプレートの `Repository` の既定値はこの形に合わせてある。公開が `Not authorized to perform sts:AssumeRoleWithWebIdentity` で止まったら、`gh api repos/dai10512/wanwan-park/actions/oidc/customization/sub` の `sub_claim_prefix` と見比べる（2026-12-24 に一度これで止まった）。

スタックがもうあるとき、`aws cloudformation deploy` はパラメーターの前回の値を使い続ける（テンプレートの既定値を変えても反映されず「No changes」になる）。値を変えるときは `--parameter-overrides Repository=dai10512@38497198/wanwan-park@1503955158` のように明示する。

ロールの権限は `amplifygen3` のアップロードと、`wanwan-park` の `production` 環境への公開だけ。アップロード用の操作（`CreateSourceUpload` など）は IAM でアプリを絞れないので、アカウント全体に効く。公開が権限不足で止まったら、Actions のログに出た操作名をテンプレートに足して 2 をもう一度実行する。

`gh` を使わない場合は、GitHub のリポジトリの Settings → Secrets and variables → Actions → Variables に `AWS_ROLE_ARN` を作る。

いまの `main` をすぐ公開したいときは、GitHub の Actions → test-and-deploy → Run workflow を押す。

やめるときは、変数 `AWS_ROLE_ARN` を消す（テストだけ動く）か、`aws cloudformation delete-stack --stack-name wanwan-park-github-deploy --region ap-northeast-1` でロールごと消す。

## 公開したあとに確かめること

- `.mjs` が JavaScript として届いているか（ブラウザの開発ツールでエラーが出ていないか）
- ずかん・記録は端末ごとに残る（localStorage）。公開先を変えると引き継がれない

## 見る人を絞りたくなったら

新しい Amplify に共有パスワードはない。IAM Identity Center か OIDC でのログインになる（[Access control](https://docs.aws.amazon.com/amplify/latest/userguide/access-control.html)）。

## やめるとき

```sh
aws amplifygen3 app delete --app wanwan-park --yes
```
