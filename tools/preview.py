"""Serve the course on loopback, including single byte ranges for video seeking."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
import re, shutil

site = Path(__file__).resolve().parents[1] / 'site'

class Preview(SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)
    def send_head(self):
        self.count = None
        file = Path(self.translate_path(self.path))
        if site not in file.resolve().parents and file.resolve() != site:
            self.send_error(404)
            return
        if file.suffix.lower() != '.mp4' or not file.is_file():
            return super().send_head()
        n = file.stat().st_size
        spec = re.fullmatch(r'bytes=(\d{0,18})-(\d{0,18})', self.headers.get('Range', ''))
        a, b = 0, n-1
        if spec and any(spec.groups()):
            first, last = spec.groups()
            if first:
                a = int(first)
                if last:
                    b = min(b, int(last))
            else:
                a = max(0, n-int(last))
            if a > b:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{n}')
                self.end_headers()
                return
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {a}-{b}/{n}')
        else:
            self.send_response(200)
        self.count = b-a+1
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Type', 'video/mp4')
        self.send_header('Content-Length', str(self.count))
        self.end_headers()
        fp = file.open('rb')
        fp.seek(a)
        return fp
    def copyfile(self, source, output):
        try:
            if self.count is None:
                return shutil.copyfileobj(source, output)
            remaining = self.count
            while remaining:
                block = source.read(min(131072, remaining))
                if not block:
                    break
                output.write(block)
                remaining -= len(block)
        except (BrokenPipeError, ConnectionResetError):
            pass

if __name__ == '__main__':
    handler = partial(Preview, directory=str(site))
    with ThreadingHTTPServer(('127.0.0.1', 8000), handler) as httpd:
        print('http://127.0.0.1:8000/', flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
