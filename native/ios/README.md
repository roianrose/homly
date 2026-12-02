# homly para iPhone

Aplicación nativa iOS con Swift y SwiftUI. El proyecto Xcode está en `Homly.xcodeproj`.

## Abrir
Abre `native/ios/Homly.xcodeproj` con Xcode 16 o posterior. Usa un simulador iOS 17+ o un iPhone compatible. El Bundle Identifier es `com.roben.homly`.

La pantalla Explore consulta `GET /v1/listings` con URLSession async/await. Antes de probar o publicar, sustituye el host de ejemplo en `Homly/Services/ListingService.swift` por el dominio HTTPS real de la API. No se incluyen claves ni secretos en la app.
