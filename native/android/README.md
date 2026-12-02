# homly para Android

Aplicación nativa Android con Kotlin y Jetpack Compose.

## Requisitos
- Android Studio actualizado
- JDK 17
- Android SDK Platform 35

## Abrir
Abre la carpeta `native/android` desde Android Studio y sincroniza Gradle.

## API
La app consulta `GET /v1/listings`. Configura la URL de la API para tu entorno mediante el campo `API_BASE_URL` de `app/build.gradle.kts`. Para emulador Android, normalmente el host local se alcanza mediante `10.0.2.2`; en dispositivo físico usa la IP LAN del equipo que ejecuta la API y HTTPS en entornos reales.

El cliente móvil no contiene credenciales ni secretos.
