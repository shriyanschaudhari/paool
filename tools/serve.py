"""Local server for working on Paool. /__v changes whenever a file is saved, so open pages can refresh.
Usage: python serve.py [port]"""
import os, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def version():
    return str(max(os.stat(os.path.join(d, f)).st_mtime_ns for d, _, fs in os.walk(ROOT) if '/tools' not in d for f in fs if f.endswith(('.js', '.html', '.css', '.json', '.png'))))
class H(SimpleHTTPRequestHandler):
    def __init__(self, *a): super().__init__(*a, directory=ROOT)
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_GET(self):
        if self.path != '/__v': return super().do_GET()
        b = version().encode(); self.send_response(200); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):  # /__shot?name saves a picture of the page into the folder named by PAOOL_SHOTS, for checking scenes
        d = os.environ.get('PAOOL_SHOTS'); n = int(self.headers.get('Content-Length', 0)); b = self.rfile.read(n); name = ''.join(c for c in self.path.split('?')[-1] if c.isalnum() or c in '-_')[:60]
        if d and self.path.startswith('/__shot?') and name and n < 2e7: open(os.path.join(d, name + '.jpg'), 'wb').write(b)
        self.send_response(204); self.end_headers()
    def log_message(self, *a): pass
class S(ThreadingHTTPServer): request_queue_size = 128  # a page asks for dozens of files at once
S(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8741), H).serve_forever()
