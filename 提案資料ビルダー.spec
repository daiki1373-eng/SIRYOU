# -*- mode: python ; coding: utf-8 -*-


a = Analysis(
    ['起動.py'],
    pathex=[],
    binaries=[],
    datas=[('提案資料ビルダー.html', '.'), ('画面スタイル.css', '.'), ('画面制御.js', '.'), ('スライド定義.js', '.'), ('素材', '素材'), ('同梱ライブラリ', '同梱ライブラリ')],
    hiddenimports=[],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name='提案資料ビルダー',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=['favicon.ico'],
)
