param([switch]$Browser)
$ErrorActionPreference = 'Stop'
$runtime = Join-Path $PSScriptRoot '.firebase-runtime'
$javaDir = Join-Path $runtime 'java'
$cli = Join-Path $runtime 'cli/node_modules/firebase-tools/lib/bin/firebase.js'
if (-not (Test-Path -LiteralPath $javaDir) -or -not (Test-Path -LiteralPath $cli -PathType Leaf)) {
    throw 'Freigegebene portable Java- und Firebase-CLI-Dateien fehlen. Siehe README.'
}
$java = Get-ChildItem -LiteralPath $javaDir -Filter java.exe -Recurse | Select-Object -First 1
if (-not $java) { throw 'Portable Java-Installation unvollstaendig.' }
$env:JAVA_HOME = $java.Directory.Parent.FullName
$env:PATH = $java.Directory.FullName + [IO.Path]::PathSeparator + $env:PATH
$env:FIREBASE_EMULATORS_PATH = Join-Path $runtime 'emulators'
$env:XDG_CONFIG_HOME = Join-Path $runtime 'config'
$env:FIREBASE_CLI_DISABLE_USAGE = 'true'
$env:CI = 'true'
$env:FIREBASE_TOKEN = $null
$env:GOOGLE_APPLICATION_CREDENTIALS = $null
$env:GOOGLE_CLOUD_PROJECT = 'demo-learnsth-local'
$env:GCLOUD_PROJECT = 'demo-learnsth-local'

$rules = Join-Path $PSScriptRoot '../v30/firestore.rules'
$testRules = Join-Path $runtime 'firestore.rules'
Copy-Item -LiteralPath $rules -Destination $testRules -Force
$rulesHash = (Get-FileHash -LiteralPath $rules -Algorithm SHA256).Hash
if ($rulesHash -ne (Get-FileHash -LiteralPath $testRules -Algorithm SHA256).Hash) { throw 'Firestore-Regelkopie stimmt nicht.' }
Write-Output ("Firestore-Regeln SHA-256: " + $rulesHash)

Push-Location -LiteralPath $PSScriptRoot
try {
    & $java.FullName -version
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & node $cli --version
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    $command = if ($Browser) { 'node preview.cjs --firebase' } else { 'node check-firebase-emulator.cjs' }
    & node $cli emulators:exec --non-interactive --only auth,firestore --project demo-learnsth-local --config firebase.preview.json $command
    exit $LASTEXITCODE
}
finally { Pop-Location }

