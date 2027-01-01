# YARD ZERO — 夜の廃病院

ブラウザで遊ぶ3DゾンビサバイバルFPS（WebGL2、外部ライブラリなし）。

- `index.html` 画面とメニュー
- `js/gfx.js` 描画、`js/world.js` マップ、`js/game.js` ゲームの仕組み、`js/models.js` 銃とゾンビの動き、`js/main.js` 表示と操作
- `js/zombies.js`, `js/guns.js` ゾンビ・手・銃の3Dモデル（`tools/mkzombie.py`, `tools/mkguns.py` で生成、共通処理は `tools/bake.py`）
- `tex/` 素材画像（`z*` ゾンビと手、`g*` 銃、`h*` 床・壁など = `tools/mktex_hi.py`、17〜18 = `tools/mktex_hospital.py`）
- `sw.js`, `manifest.webmanifest` ホーム画面アプリ用

手元で動かすときは `python3 -m http.server` などで配信して開きます。
