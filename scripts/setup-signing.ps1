# One-time: make the app's release signing key and give it to GitHub so releases are built and signed there.
# Run it yourself in PowerShell from the repo folder:   .\scripts\setup-signing.ps1
# You type the password here, in your own terminal. It goes into the key and into a GitHub secret, and nowhere else.
# Afterwards, store the key file and the password in Bitwarden (see the end). Lose either and existing installs
# can never be updated: they'd have to uninstall and reinstall.
$ErrorActionPreference = 'Stop'
$repo = 'lukelangleyai/meeting-copilot'
$dir  = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'meeting-copilot-signing'
$jks  = Join-Path $dir 'meeting-copilot-release.jks'
if (Test-Path $jks) { throw "A key already exists at $jks. Not overwriting it." }

$keytool = Get-Command keytool -ErrorAction SilentlyContinue
if (-not $keytool) { $keytool = Get-ChildItem 'C:\Program Files\Eclipse Adoptium\*\bin\keytool.exe' | Select-Object -Last 1 }
if (-not $keytool) { throw 'keytool not found. Install the JDK 21 first (README: Android app).' }
gh auth status | Out-Null

$p1 = Read-Host 'New password for the signing key (12+ characters)' -AsSecureString
$p2 = Read-Host 'Same password again' -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p1))
$again = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p2))
if ($plain -ne $again) { throw "Passwords don't match. Nothing was made." }
if ($plain.Length -lt 12) { throw 'Use at least 12 characters. Nothing was made.' }

New-Item -ItemType Directory -Force $dir | Out-Null
$env:MC_SIGN_PW = $plain
try {
  & $keytool -genkeypair -keystore $jks -storetype PKCS12 -alias meeting-copilot -keyalg RSA -keysize 4096 `
    -validity 10000 -storepass:env MC_SIGN_PW -dname 'CN=Meeting Copilot, O=Turned Up, C=AU'
  if ($LASTEXITCODE -ne 0) { throw 'keytool failed.' }
  [Convert]::ToBase64String([IO.File]::ReadAllBytes($jks)) | gh secret set ANDROID_KEYSTORE_BASE64 --repo $repo
  gh secret set ANDROID_KEYSTORE_PASSWORD --repo $repo --body $plain   # --body, not a pipe: a piped newline would become part of the password
} finally {
  Remove-Item Env:MC_SIGN_PW -ErrorAction SilentlyContinue
  $plain = $null; $again = $null
}

Write-Host ''
Write-Host 'Done. GitHub now has the key as secrets ANDROID_KEYSTORE_BASE64 and ANDROID_KEYSTORE_PASSWORD.' -ForegroundColor Green
Write-Host "Key file: $jks"
Write-Host 'Now, in Bitwarden: new item "Meeting Copilot signing key" -> the password, and attach the .jks file'
Write-Host '(or paste the file as base64 into a secure note). Then you can delete the local copy if you like.'
