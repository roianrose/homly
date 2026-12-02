# homly para Android

Aplicación nativa Android con Kotlin y Jetpack Compose.

## Requisitos
- Android Studio actualizado
- JDK 17
- Android SDK Platform 35

## Ejecutar
Abre `native/android` desde Android Studio y sincroniza Gradle. La configuración predeterminada usa `http://10.0.2.2:4000`, dirección del host local vista desde el emulador Android.

Para un teléfono físico, configura la IP LAN del equipo que ejecuta la API:

```bash
./gradlew assembleDebug -PHOMLY_API_BASE_URL=http://192.168.1.10:4000
```

Para producción, configura una URL HTTPS:

```bash
./gradlew assembleRelease -PHOMLY_API_BASE_URL=https://api.tudominio.com
```

El permiso de tráfico HTTP sin cifrar solo se habilita cuando la URL configurada usa HTTP. No guardes credenciales ni secretos en la aplicación.
