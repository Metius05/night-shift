import java.util.Properties

plugins {
    id("com.android.application")
}

val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties()
if (keystorePropertiesFile.exists()) {
    keystorePropertiesFile.inputStream().use { keystoreProperties.load(it) }
}

fun signingValue(key: String, env: String): String? =
    keystoreProperties.getProperty(key) ?: System.getenv(env)

android {
    namespace = "ru.belybor.lastsession"
    compileSdk = 35

    defaultConfig {
        applicationId = "ru.belybor.lastsession"
        minSdk = 26
        targetSdk = 34
        versionCode = 4
        versionName = "2.0.2"
    }

    signingConfigs {
        create("release") {
            val storePath = signingValue("storeFile", "RELEASE_STORE_FILE")
                ?: error("Не задан storeFile: заполни android/keystore.properties или RELEASE_STORE_FILE")
            val storePwd = signingValue("storePassword", "RELEASE_STORE_PASSWORD")
                ?: error("Не задан storePassword: заполни android/keystore.properties или RELEASE_STORE_PASSWORD")
            val alias = signingValue("keyAlias", "RELEASE_KEY_ALIAS")
                ?: error("Не задан keyAlias: заполни android/keystore.properties или RELEASE_KEY_ALIAS")
            val keyPwd = signingValue("keyPassword", "RELEASE_KEY_PASSWORD")
                ?: error("Не задан keyPassword: заполни android/keystore.properties или RELEASE_KEY_PASSWORD")
            storeFile = rootProject.file(storePath)
            storePassword = storePwd
            keyAlias = alias
            keyPassword = keyPwd
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
