# Build and Share

How the code becomes an app on a phone.

## 1. Building the APK

`npm run apk` runs [scripts/build-apk.sh](../scripts/build-apk.sh): it makes `android/` from `app.json`, builds with Gradle on half the processor, signs the result and puts it in `dist/electricity.apk`. It needs JDK 17 and the Android SDK.

| Variable | Default | For |
|---|---|---|
| `JAVA_HOME` | `~/Android/jdk-17` | JDK 17 |
| `ANDROID_HOME` | `~/Android/Sdk` | Android SDK |
| `BUILD_CORES` | Half of them | More is faster and heavier |
| `ARCH` | `arm64-v8a`, today's phones | `x86_64` for an emulator |
| `SIGNING_DIR` | `~/.electricity-bill-signing` | Your private key |

To only try it out: `TEST_KEY=1 npm run apk`. That APK is signed with the public test key and can't be updated by the real app.

## 2. Signing, once

1. `npm run signing-key` makes your private key. **Back that folder up and never share or commit it.** It is another key than the one of Masanta.
2. `npm run apk` stops and prints the key's public fingerprint. Paste it as `release_key` in the build script.
3. From then on the build stops when the key is missing or another one.

## 3. Sharing a version

1. Raise `version` and `versionCode` in [app.json](../app.json).
2. `make check && npx expo-doctor`, then `npm run apk`.
3. Install it over the old version on your own phone. The readings must still be there.

Never change `package` in `app.json`: phones would see another app, without the data.
