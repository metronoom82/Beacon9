"""Serve only the exported build, including precompressed WebAssembly/game assets."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import argparse
ROOT=Path(__file__).resolve().parents[2]
BUILD=ROOT/'build/beacon9-machine-controls/browserpreview'
class Handler(SimpleHTTPRequestHandler):
 extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.pck':'application/octet-stream','.js':'text/javascript'}
 def __init__(self,request,client_address,server):super().__init__(request,client_address,server,directory=str(server.build_directory))
 def list_directory(self,path):self.send_error(404);return None
 def send_head(self):
  path=urlsplit(self.path).path
  if path.endswith('/'):path+='index.html'
  name=Path(path).name
  if path=='/'+name and name.startswith('index.') and name.endswith(('.js','.wasm','.pck')) and 'gzip' in self.headers.get('Accept-Encoding',''):
   target=self.server.build_directory/(name+'.gz')
   if target.is_file():
    self.send_response(200);self.send_header('Content-type',self.guess_type(name));self.send_header('Content-Encoding','gzip');self.send_header('Vary','Accept-Encoding');self.send_header('Content-Length',str(target.stat().st_size));self.end_headers();return target.open('rb')
  return super().send_head()
 def end_headers(self):
  self.send_header('Cache-Control','no-cache');self.send_header('Cross-Origin-Opener-Policy','same-origin');self.send_header('Cross-Origin-Embedder-Policy','require-corp');super().end_headers()
def make_server(build_directory,port=0,host='0.0.0.0'):
 server=ThreadingHTTPServer((host,port),Handler)
 server.build_directory=Path(build_directory).resolve()
 return server

def main():
 parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8090);parser.add_argument('--build-dir',type=Path);args=parser.parse_args()
 print(f'BEACON9 speelbare browserpreview — 0.0.0.0:{args.port}',flush=True)
 with make_server(args.build_dir or BUILD,args.port) as server:server.serve_forever()

if __name__=='__main__':main()
