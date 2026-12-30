$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
if(-not $IsWindows -or $env:RUNNER_OS -ne 'Windows' -or $env:GITHUB_ACTIONS -ne 'true'){throw 'Run installer smoke only on the hosted Windows runner.'}
$root=Resolve-Path (Join-Path $PSScriptRoot '../../..')
$version=(git -C $root show HEAD:VIDEOHUB-RELEASE-VERSION.txt).Trim()
if($version -notmatch '^\d+\.\d+\.\d+$'){throw 'Invalid committed release version.'}
$build=Join-Path $env:RUNNER_TEMP 'videohub-windows'
$installer=Join-Path $build ("out/Arc-VideoHub-Setup-$version.exe")
$expected=(Get-Content "$installer.sha256" -Raw).Trim().Split(' ')[0]
if((Get-FileHash $installer -Algorithm SHA256).Hash -ine $expected){throw 'Candidate checksum mismatch.'}
if((Get-AuthenticodeSignature $installer).Status -ne 'NotSigned'){throw 'Expected unsigned candidate.'}
$oldName='VideoHub-Studio-Setup-0.1.16.exe'
$release=Invoke-RestMethod 'https://api.github.com/repos/ZicoZ7/arc-videohub/releases/tags/v0.1.16'
$oldAsset=@($release.assets | Where-Object {$_.name -eq $oldName})
if($oldAsset.Count -ne 1 -or $oldAsset[0].digest -ne 'sha256:a2e68d9b645746c0f536b4d5577afa247b4394ae0ef37e666f541abc1bfbf540' -or [Int64]$oldAsset[0].size -ne 768544847){throw 'Missing previous official artifact checksum.'}
$previous=Join-Path $build $oldName
Invoke-WebRequest "https://github.com/ZicoZ7/arc-videohub/releases/download/v0.1.16/$oldName" -OutFile $previous
if((Get-FileHash $previous -Algorithm SHA256).Hash -ine $oldAsset[0].digest.Substring(7)){throw 'Previous official artifact checksum mismatch.'}
$install=Join-Path $env:LOCALAPPDATA 'Programs/VideoHub Studio'
function Install-Exact($file){
  $r=Start-Process -FilePath $file -ArgumentList '/S' -WindowStyle Hidden -PassThru -Wait
  if($r.ExitCode -ne 0){throw "Installer exit: $($r.ExitCode)"}
}
Install-Exact $previous
if(-not (Test-Path (Join-Path $install 'VideoHub Studio.exe'))){throw 'Previous installer did not use the expected path.'}
$profile=Join-Path $env:APPDATA 'VideoHub Studio'
$sample=Join-Path $profile 'qa-private-project'
New-Item -ItemType Directory -Path $sample | Out-Null
$sentinel=Join-Path $sample 'keep.txt'
'0.1.16 upgrade preservation fixture' | Set-Content $sentinel -Encoding ascii
$keep=(Get-FileHash $sentinel -Algorithm SHA256).Hash
Install-Exact $installer
$candidates=@($install,(Join-Path $env:LOCALAPPDATA 'Programs/arc VideoHub')) | Where-Object {Test-Path (Join-Path $_ 'arc VideoHub.exe')}
if(@($candidates).Count -ne 1){throw 'Expected exactly one upgraded arc VideoHub executable.'}
if(Test-Path (Join-Path $install 'VideoHub Studio.exe')){throw 'Old executable still installed after rename.'}
$install=@($candidates)[0]
$exe=Join-Path $install 'arc VideoHub.exe'
if((Get-Item $exe).VersionInfo.ProductName -ne 'arc VideoHub'){throw 'Wrong visible Windows product name.'}
$apps=@(Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue | Where-Object {$_.DisplayName -match '^(arc VideoHub|VideoHub Studio)(\s|$)'})
if($apps.Count -ne 1 -or $apps[0].DisplayName -notlike 'arc VideoHub*'){throw 'Brand upgrade created duplicate or old uninstall registration.'}
if((Get-FileHash $sentinel -Algorithm SHA256).Hash -ne $keep){throw 'Existing project fixture changed during upgrade.'}
$studio=Join-Path $install 'resources/studio'
if((Get-Content (Join-Path $studio 'VIDEOHUB-RELEASE-VERSION.txt') -Raw).Trim() -ne $version){throw 'Wrong installed version.'}
$docs=Get-Content (Join-Path $studio 'STYLE-DOCS.json') -Raw | ConvertFrom-Json
foreach($f in $docs.files){
 if((Get-FileHash (Join-Path $studio $f.path) -Algorithm SHA256).Hash -ine $f.sha256){throw "Installed guide hash mismatch: $($f.path)"}
}
$node=Join-Path $install 'resources/runtime/node/node.exe'
$whisper=Join-Path $install 'resources/runtime/whisper/whisper-cli.exe'
& $node --version
& $whisper --help
$env:VIDEOHUB_PORT='7796'
$app=Start-Process $exe -WindowStyle Hidden -PassThru
try {
  $info=$null
  for($i=0;$i -lt 45;$i++){
    if($app.HasExited){throw "App exited early: $($app.ExitCode)"}
    try{$info=Invoke-RestMethod 'http://127.0.0.1:7796/api/app-update' -TimeoutSec 2;break}catch{Start-Sleep -Seconds 1}
  }
  if($info.current -ne $version){throw "Installed updater did not report version $version."}
  if((Invoke-WebRequest 'http://127.0.0.1:7796/studio.html').StatusCode -ne 200){throw 'Installed Studio did not answer.'}
  if((Get-FileHash $installer -Algorithm SHA256).Hash -ine $expected){throw 'Candidate changed after testing.'}
  node Videohub-main/scripts/smoke-caption-exports.mjs http://127.0.0.1:7796
  Write-Output "Exact unsigned $version installer upgraded 0.1.16 and the installed Studio started: $expected"
} finally {
  if(-not $app.HasExited){Stop-Process -Id $app.Id}
}
