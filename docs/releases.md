# Releases

The Android app is built and signed by GitHub Actions (`.github/workflows/release.yml`) when a version tag is pushed. Testers install the APK from the release once; after that the app's **Update ready** card on Home brings each new version in one tap.

## One-time: the signing key (Luke)

Every release must be signed with the same key, or Android refuses to update existing installs. The key never goes in the repo.

1. In PowerShell, from the repo folder: `.\scripts\setup-signing.ps1`
2. Type a new password when asked (12+ characters). The script makes the key, and sets two GitHub secrets: `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD`.
3. Put the password and the key file (`Documents\meeting-copilot-signing\meeting-copilot-release.jks`) in Bitwarden. **Losing either means no more updates for existing installs.**

## Each release

1. Add a `## <version>` section at the top of `CHANGELOG.md`: what changed, in plain words. It becomes the release notes.
2. Bump `"version"` in `package.json` (e.g. `0.3.0` → `0.3.1`). The Android version number comes from it.
3. Merge to `main`, then tag and push:
   ```
   git tag v0.3.1
   git push origin v0.3.1
   ```
4. The workflow checks the tag matches `package.json`, runs the tests, builds and signs the APK, verifies the signature, and publishes a GitHub Release with the APK and its SHA-256.
5. Within 6 hours of opening the app, every installed copy shows **Update ready**.

Test builds (`v0.2.0-test…`) are pre-releases signed with a developer's debug key. The app never offers them as updates, and they can't update over a release build (or the other way round): uninstall first.

## How the in-app update works

- `UpdatePlugin.java` asks `api.github.com/repos/lukelangleyai/meeting-copilot/releases/latest`. A newer version with an `.apk` from this repo's releases shows the card.
- **Update** downloads the APK to the app's own cache, checks it's this app signed with the same key, and opens Android's installer, which asks the user. The first time, Android asks to allow installs from Meeting Copilot.
- This is the only use of the internet permission. The web page's content rules still block it from sending anything.
