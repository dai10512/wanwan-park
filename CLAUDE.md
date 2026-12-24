# wanwan-park

## 使う AI

- 普段の開発は Claude Code（Opus）で行う
- 3D を扱う部分（3D モデル・Three.js の場面・光・カメラなど）は、Codex の GPT Astra 6.3（`gpt-6.3-astra`）を使ってよい

## git

- PR は作らない。`main` に直接コミットして push する
- `main` に push すると、GitHub Actions がテストのあと本番（Amplify の production）に自動で公開する。push の前に手元でテストを通す（README の「テスト」）
