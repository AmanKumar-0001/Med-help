$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$userDataDir = "C:\Users\User\AppData\Local\Google\Chrome\User Data"
if (!(Test-Path $userDataDir)) {
    New-Item -ItemType Directory -Path $userDataDir -Force | Out-Null
}
$proc = Start-Process -FilePath $edgePath -ArgumentList @(
    "--remote-debugging-port=9222",
    "--user-data-dir=$userDataDir",
    "--headless=new",
    "--no-first-run",
    "--no-default-browser-check"
) -PassThru
Start-Sleep -Seconds 3
$portFile = Join-Path $userDataDir "DevToolsActivePort"
Write-Host "DevToolsActivePort exists:" (Test-Path $portFile)
if (Test-Path $portFile) {
    Get-Content $portFile
}
