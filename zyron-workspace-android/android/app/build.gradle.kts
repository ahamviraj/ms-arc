import java.util.Properties
import java.io.FileInputStream

plugins {
    id("com.android.application")
    id("kotlin-android")
    id("dev.flutter.flutter-gradle-plugin")
}

val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    FileInputStream(keystorePropertiesFile).use { keystoreProperties.load(it) }
}

android {
    namespace = "com.zyron.workspace"
    compileSdk = 35
    ndkVersion = flutter.ndkVersion

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    defaultConfig {
        applicationId = "com.zyron.workspace"
        versionCode = flutter.versionCode
        versionName = flutter.versionName
        minSdk = 27
        targetSdk = 35
    }

    flavorDimensions += listOf("api")

    productFlavors {
        create("legacy") {
            dimension = "api"
            applicationId = "com.zyron.workspace"
            minSdk = 27
            targetSdk = 29
            resValue("string", "app_name", "Zyron Workspace (8.1-10)")
            versionNameSuffix = "-legacy"
        }
        create("modern") {
            dimension = "api"
            applicationId = "com.zyron.workspace"
            minSdk = 30
            targetSdk = 35
            resValue("string", "app_name", "Zyron Workspace")
            versionNameSuffix = "-modern"
        }
    }

    signingConfigs {
        if (keystorePropertiesFile.exists()) {
            create("release") {
                val alias = keystoreProperties.getProperty("keyAlias")?.takeIf { it.isNotBlank() }
                    ?: throw GradleException("key.properties missing keyAlias")
                val keyPass = keystoreProperties.getProperty("keyPassword")?.takeIf { it.isNotBlank() }
                    ?: throw GradleException("key.properties missing keyPassword")
                val storePath = keystoreProperties.getProperty("storeFile")?.takeIf { it.isNotBlank() }
                    ?: throw GradleException("key.properties missing storeFile")
                val storePass = keystoreProperties.getProperty("storePassword")?.takeIf { it.isNotBlank() }
                    ?: throw GradleException("key.properties missing storePassword")
                keyAlias = alias
                keyPassword = keyPass
                storeFile = file(storePath)
                storePassword = storePass
            }
        }
    }

    buildTypes {
        getByName("debug") {
            isMinifyEnabled = false
        }
        getByName("release") {
            signingConfig = signingConfigs.findByName("release")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
}

flutter {
    source = "../.."
}
