"""
求人ボックス 提案資料ビルダー デスクトップ版
ダブルクリックで起動できるデスクトップアプリ。
"""
import os
import sys
import webbrowser
import http.server
import threading
import socket
import base64
import subprocess
import tempfile
from pathlib import Path


def choose_save_path(default_filename):
    try:
        import tkinter as tk
        from tkinter import filedialog

        root = tk.Tk()
        root.withdraw()
        root.attributes("-topmost", True)
        path = filedialog.asksaveasfilename(
            title="PDFの保存先を選択",
            defaultextension=".pdf",
            initialfile=default_filename,
            filetypes=[("PDFファイル", "*.pdf")]
        )
        root.destroy()
        return path
    except Exception:
        return ""


class DesktopApi:
    def _find_headless_browser(self):
        candidates = [
            Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
            Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
            Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
            Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
        ]
        for candidate in candidates:
            if candidate.exists():
                return str(candidate)
        return ""

    def save_pdf(self, default_filename, pdf_base64):
        try:
            path = choose_save_path(default_filename)
            if not path:
                return {"saved": False, "cancelled": True}

            with open(path, "wb") as file:
                file.write(base64.b64decode(pdf_base64))

            return {"saved": True, "path": path}
        except Exception as exc:
            return {"saved": False, "error": str(exc)}

    def save_pdf_via_browser(self, default_filename, html_content):
        try:
            browser_path = self._find_headless_browser()
            if not browser_path:
                return {"saved": False, "error": "Chrome または Edge が見つかりませんでした。"}

            pdf_path = choose_save_path(default_filename)
            if not pdf_path:
                return {"saved": False, "cancelled": True}

            with tempfile.TemporaryDirectory() as temp_dir:
                html_path = Path(temp_dir) / "pdf_export.html"
                html_path.write_text(html_content, encoding="utf-8")

                command = [
                    browser_path,
                    "--headless=new",
                    "--disable-gpu",
                    "--allow-file-access-from-files",
                    "--run-all-compositor-stages-before-draw",
                    "--virtual-time-budget=3000",
                    "--no-pdf-header-footer",
                    f"--print-to-pdf={pdf_path}",
                    html_path.as_uri()
                ]
                completed = subprocess.run(command, capture_output=True, text=True, timeout=120)
                if completed.returncode != 0:
                    stderr = completed.stderr.strip() or completed.stdout.strip() or "不明なエラー"
                    return {"saved": False, "error": stderr}

            return {"saved": True, "path": pdf_path, "method": "browser"}
        except subprocess.TimeoutExpired:
            return {"saved": False, "error": "PDF書き出しがタイムアウトしました。"}
        except Exception as exc:
            return {"saved": False, "error": str(exc)}

def get_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(('', 0))
        return s.getsockname()[1]

def launch_browser(base_dir):
    port = get_free_port()
    os.chdir(base_dir)

    handler = http.server.SimpleHTTPRequestHandler
    httpd = http.server.HTTPServer(('127.0.0.1', port), handler)

    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()

    url = f"http://127.0.0.1:{port}/提案資料ビルダー.html"
    print(f"ブラウザで起動します: {url}")
    webbrowser.open(url)

    print("\n提案資料ビルダーが起動しました。")
    print("終了するにはこのウィンドウを閉じるか、Ctrl+C を押してください。\n")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n終了します...")
        httpd.shutdown()

def main():
    # HTMLファイルのパスを取得
    if getattr(sys, 'frozen', False):
        base_dir = sys._MEIPASS
    else:
        base_dir = os.path.dirname(os.path.abspath(__file__))
    
    html_path = os.path.join(base_dir, "提案資料ビルダー.html")
    
    if not os.path.exists(html_path):
        print(f"エラー: {html_path} が見つかりません")
        input("Enterキーで終了...")
        return

    # pywebviewが使えるか試す
    try:
        import webview
        print("デスクトップウィンドウで起動します...")
        api = DesktopApi()
        webview.create_window(
            '求人ボックス 提案資料ビルダー デスクトップ版',
            html_path,
            js_api=api,
            width=1600,
            height=960,
            min_size=(1180, 760)
        )
        webview.start()
        return
    except ImportError:
        print("pywebview が見つからないため、ブラウザで起動します。")
    except Exception as exc:
        print(f"デスクトップウィンドウを起動できなかったため、ブラウザで起動します: {exc}")

    launch_browser(base_dir)

if __name__ == '__main__':
    main()
