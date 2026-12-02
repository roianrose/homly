# homly para iPhone

Aplicación nativa para iOS con Swift y SwiftUI.

## Abrir en Xcode
1. Abre Xcode 16 o posterior.
2. Crea un proyecto nuevo de tipo iOS App llamado `Homly`, con interfaz SwiftUI y lenguaje Swift.
3. Sustituye los archivos de código generados por los archivos de `Homly/App`, `Homly/Models`, `Homly/Services` y `Homly/Views`.
4. Usa el Bundle Identifier `com.roben.homly` y un deployment target iOS 17 o posterior.

La pantalla Explore consulta `GET /v1/listings` con URLSession async/await. Sustituye el host de ejemplo en `ListingService.swift` por el dominio HTTPS de la API antes de probar o publicar. No se incluyen claves ni secretos en la app.
