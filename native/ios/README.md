# homly para iPhone

Aplicación nativa iOS con Swift y SwiftUI. El proyecto Xcode está en `Homly.xcodeproj`.

## Abrir y ejecutar
Abre `native/ios/Homly.xcodeproj` con Xcode 16 o posterior. Selecciona el scheme `Homly` y un simulador iOS 17+.

La configuración de Debug usa `http://127.0.0.1:4000` para desarrollo local en el simulador. Para probar en un iPhone físico, cambia el valor `HOMLY_API_BASE_URL` en Build Settings por la IP LAN del equipo que ejecuta la API (por ejemplo, `http://192.168.1.10:4000`). Para Release y producción utiliza exclusivamente una URL HTTPS real.

La pantalla Explore consulta `GET /v1/listings` con URLSession async/await. No se incluyen claves ni secretos en la app.
