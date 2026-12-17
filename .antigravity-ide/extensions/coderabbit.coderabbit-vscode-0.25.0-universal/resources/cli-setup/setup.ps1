#Requires -Version 5.1
param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('check', 'setup')][string]$Action
)
$ErrorActionPreference = 'Stop'
try {
    $CliCommand = Get-Command coderabbit -CommandType Application -ErrorAction SilentlyContinue
    $Cli = if ($CliCommand) { $CliCommand.Source } else { $null }
    $InstalledCli = Join-Path $env:LOCALAPPDATA 'Programs\coderabbit\coderabbit.exe'
    if (-not $Cli -and (Test-Path -LiteralPath $InstalledCli -PathType Leaf)) {
        $Cli = $InstalledCli
    }
    # Checking availability never executes the CLI or downloads anything.
    if ($Action -eq 'check') {
        if ($Cli) { exit 0 } else { exit 3 }
    }
    if (-not $Cli) {
        $Installer = Join-Path ([System.IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString() + '.ps1')
        $PreviousSource = $env:CRS
        $PreviousSkipLogin = $env:CR_CLI_SKIP_LOGIN
        try {
            Invoke-WebRequest -UseBasicParsing -TimeoutSec 120 -Uri 'https://cli.coderabbit.ai/install.ps1' -OutFile $Installer
            # Skills do not need authentication. Leave sign-in to the first CLI review.
            $env:CRS = 'vsc1'
            $env:CR_CLI_SKIP_LOGIN = '1'
            & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $Installer
            if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
        } finally {
            $env:CRS = $PreviousSource
            $env:CR_CLI_SKIP_LOGIN = $PreviousSkipLogin
            Remove-Item -LiteralPath $Installer -Force -ErrorAction SilentlyContinue
        }
        $Cli = $InstalledCli
    }
    & $Cli --version
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    $HelpText = & $Cli --help
    if ($LASTEXITCODE -ne 0 -or -not ($HelpText | Select-String '^\s+skills(?:\s|$)')) {
        throw 'This CLI does not support skills yet. Run coderabbit update, then retry Set up CLI and skills.'
    }
    & $Cli skills
    exit $LASTEXITCODE
} catch {
    Write-Error $_ -ErrorAction Continue
    exit 1
}
