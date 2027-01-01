# YARD ZERO

ボディカメラ映像風の3D FPS。4対4の対人戦（相手はAI）とゾンビモード（WebGL2、外部ライブラリなし）。

- `index.html` 画面とメニュー
- `js/gfx.js` 描画、`js/world.js` マップ、`js/game.js` ゲームの仕組み、`js/models.js` 銃とゾンビの動き、`js/main.js` 表示・操作・ボディカメラ、`js/versus.js` 対人戦
- `js/soldiers.js` 兵士の3Dモデル（`tools/mksoldier.py` で生成）
- `js/zombies.js`, `js/guns.js` ゾンビ・手・銃の3Dモデル（`tools/mkzombie.py`, `tools/mkguns.py` で生成、共通処理は `tools/bake.py`）
- `tex/` 素材画像（`z*` ゾンビと手、`g*` 銃、`h*` 床・壁など = `tools/mkphoto.py`（地面だけ `mktex_hi.py`）、17〜18 = `tools/mktex_hospital.py`）
- `sw.js`, `manifest.webmanifest` ホーム画面アプリ用

手元で動かすときは `python3 -m http.server` などで配信して開きます。

マップは11種類（`js/world.js` が廃病院、`js/maps.js` がほかの10種類と切り替え処理）。ゾンビは廃病院専用です。追加マップの素材は `tools/mkphoto2.py` と `tools/mksurf.py` で作っています。

床・壁・木・金属の写真素材は [Poly Haven](https://polyhaven.com)（CC0）のものです。`tools/mkphoto.py` で加工、室内の光は `tools/mkgi.py` で事前計算しています。
