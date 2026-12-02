plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

val homlyApiBaseUrl = providers.gradleProperty("HOMLY_API_BASE_URL")
    .orElse(providers.environmentVariable("HOMLY_API_BASE_URL"))
    .orElse("http://10.0.2.2:4000")
    .get()

android {
    namespace = "com.roben.homly"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.roben.homly"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
        buildConfigField("String", "API_BASE_URL", "\"$homlyApiBaseUrl\"")
        manifestPlaceholders["usesCleartextTraffic"] = homlyApiBaseUrl.startsWith("http://").toString()
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2024.12.01")
    implementation(composeBom)
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    debugImplementation("androidx.compose.ui:ui-tooling")
}
