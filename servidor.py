import http.server
import socketserver
import mimetypes
import sys

PORT = 8000

# Fix Windows registry MIME type bug programmatically
mimetypes.init()
mimetypes.add_type('application/javascript', '.js')
mimetypes.add_type('application/wasm', '.wasm')
mimetypes.add_type('application/json', '.json')
mimetypes.add_type('application/pdf', '.pdf')
mimetypes.add_type('text/css', '.css')

Handler = http.server.SimpleHTTPRequestHandler

print("=====================================================================")
print("            CARRERA ATLETICA CIUDAD DE TUNJA - APP WEB               ")
print("=====================================================================")
print(f"Servidor activo en: http://localhost:{PORT}")
print("Para apagar el servidor, cierre esta ventana o presione CTRL+C.")
print("=====================================================================")

try:
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\nServidor detenido por el usuario.")
    sys.exit(0)
except Exception as e:
    print(f"\nError al iniciar el servidor: {e}")
    sys.exit(1)
