# Windows PowerShell 5.1 / .NET Framework 4.8, independent WebView2 window.
$ErrorActionPreference = 'Stop'
try {
    $root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\rebuild')).Path
    if (!(Test-Path -LiteralPath "$root\index.html")) { throw 'Extract the entire repository before launching.' }
    $version = '1.0.3537.50'
    $arch = if ([Environment]::Is64BitProcess) { 'x64' } else { 'x86' }
    $local = Join-Path $env:LOCALAPPDATA 'KimiaLovePreview'
    $sdk = Join-Path $local "$version-$arch"
    $files = @("runtimes\win-$arch\native\WebView2Loader.dll", 'lib\net462\Microsoft.Web.WebView2.Core.dll', 'lib\net462\Microsoft.Web.WebView2.WinForms.dll')
    function Confirm-MicrosoftFile([string]$path) {
        $signature = Get-AuthenticodeSignature -LiteralPath $path
        if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch '(^|, )O=Microsoft Corporation(,|$)') {
            throw "Microsoft signature verification failed for $path"
        }
    }
    if (!(Test-Path -LiteralPath $sdk)) {
        Write-Host 'Preparing the desktop window from Microsoft WebView2 (first launch)...'
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $temp = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
        New-Item -ItemType Directory -Path "$temp\verified" -Force | Out-Null
        try {
            $package = 'microsoft.web.webview2'
            Invoke-WebRequest -UseBasicParsing -Uri "https://api.nuget.org/v3-flatcontainer/$package/$version/$package.$version.nupkg" -OutFile "$temp\sdk.zip"
            Add-Type -AssemblyName System.IO.Compression.FileSystem
            $zip = [IO.Compression.ZipFile]::OpenRead("$temp\sdk.zip")
            try {
                foreach ($file in $files) {
                    $entry = $zip.GetEntry($file.Replace('\','/'))
                    if (!$entry) { throw "Missing package file: $file" }
                    $target = Join-Path "$temp\verified" $entry.Name
                    [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $target)
                    Confirm-MicrosoftFile $target
                }
            } finally { $zip.Dispose() }
            New-Item -ItemType Directory -Path $local -Force | Out-Null
            Move-Item -LiteralPath "$temp\verified" -Destination $sdk
        } finally { Remove-Item -LiteralPath $temp -Recurse -Force }
    }
    foreach ($file in $files) { Confirm-MicrosoftFile (Join-Path $sdk ([IO.Path]::GetFileName($file))) }
    $env:PATH = "$sdk;$env:PATH"
    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -Path "$sdk\Microsoft.Web.WebView2.Core.dll"
    Add-Type -Path "$sdk\Microsoft.Web.WebView2.WinForms.dll"
    [Microsoft.Web.WebView2.Core.CoreWebView2Environment]::SetLoaderDllFolderPath($sdk)
    [Windows.Forms.Application]::EnableVisualStyles()
    $form = New-Object Windows.Forms.Form
    $form.Text = 'Infinite Love - Preview'
    $form.StartPosition = 'CenterScreen'
    $form.Width = 1024
    $form.Height = 800
    $view = New-Object Microsoft.Web.WebView2.WinForms.WebView2
    $view.Dock = 'Fill'
    $props = New-Object Microsoft.Web.WebView2.WinForms.CoreWebView2CreationProperties
    $props.UserDataFolder = Join-Path $local 'Profile'
    $view.CreationProperties = $props
    $form.Controls.Add($view)
    $form.Add_Shown({
        try {
            $task = $view.EnsureCoreWebView2Async($null)
            while (!$task.IsCompleted) {
                [Windows.Forms.Application]::DoEvents()
                if ($form.IsDisposed) { return }
                Start-Sleep -Milliseconds 20
            }
            $task.GetAwaiter().GetResult()
            $core = $view.CoreWebView2
            $core.SetVirtualHostNameToFolderMapping('kimia.example', $root, [Microsoft.Web.WebView2.Core.CoreWebView2HostResourceAccessKind]::Deny)
            $core.add_NavigationStarting({ param($sender,$eventArgs)
                if (([uri]$eventArgs.Uri).GetLeftPart([UriPartial]::Authority) -ne 'https://kimia.example') { $eventArgs.Cancel = $true }
            })
            $core.add_NewWindowRequested({ param($sender,$eventArgs) $eventArgs.Handled = $true })
            $core.Navigate('https://kimia.example/index.html')
        } catch {
            $script:startupError = $_.Exception.Message
            $form.Close()
        }
    })
    [Windows.Forms.Application]::Run($form)
    $form.Dispose()
    if ($script:startupError) { throw $script:startupError }
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host 'Check your connection during first setup and install Microsoft WebView2 Evergreen Runtime if missing:'
    Write-Host 'https://developer.microsoft.com/microsoft-edge/webview2/'
    exit 1
}
