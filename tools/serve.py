# Local development server for the app: like `python -m http.server`, but tells the browser to revalidate
# every file, so edits always show up on reload (the plain server lets browsers reuse stale copies).
# Usage: python tools/serve.py [port] [directory]        defaults: 8765 app
import functools
import http.server
import os
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    root = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    directory = os.path.join(root, sys.argv[2] if len(sys.argv) > 2 else 'app')
    handler = functools.partial(NoCacheHandler, directory=directory)
    with http.server.ThreadingHTTPServer(('127.0.0.1', port), handler) as httpd:
        print(f'Serving {directory} at http://localhost:{port}  (Ctrl+C to stop)')
        httpd.serve_forever()
