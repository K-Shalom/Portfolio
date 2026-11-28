param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('app', 'migrator', 'test')]
    [string]$Role
)

$ErrorActionPreference = 'Stop'
$workspacePath = Split-Path -Parent $PSScriptRoot
$settings = @{
    app = @('.env.local', 'DATABASE_URL', 'DATABASE_EXPECTED_HOST', 'portfolio_staging_app', 'portfolio_db')
    migrator = @('.env.neon-staging-migrate.local', 'DATABASE_URL', 'DATABASE_EXPECTED_HOST', 'portfolio_staging_migrator', 'portfolio_db')
    test = @('.env.neon-staging-test.local', 'TEST_DATABASE_URL', 'TEST_DATABASE_EXPECTED_HOST', 'portfolio_staging_test', 'portfolio_integration_test')
}
$selection = $settings[$Role]
$configPath = Join-Path $workspacePath $selection[0]
$configText = [System.IO.File]::ReadAllText($configPath)
$hostMatch = [regex]::Match($configText, '(?m)^' + $selection[2] + '=([^\r\n]+)')
if (-not $hostMatch.Success) { throw 'Expected staging hostname is missing. No credential changed.' }
$expectedHostname = $hostMatch.Groups[1].Value.Trim()
$requiredHostname = if ($Role -eq 'app') {
    'ep-bold-math-arls46cj-pooler.c-4.us-west-2.aws.neon.tech'
} else {
    'ep-bold-math-arls46cj.c-4.us-west-2.aws.neon.tech'
}
if ($expectedHostname -cne $requiredHostname) { throw 'Expected hostname differs from the owner-confirmed staging endpoint. No credential changed.' }
$ignored = & git -C $workspacePath check-ignore -- $selection[0]
if ($LASTEXITCODE -ne 0 -or $ignored -ne $selection[0]) { throw 'Environment file must be Git-ignored.' }
$tracked = & git -C $workspacePath ls-files -- $selection[0]
if ($tracked) { throw 'Environment file is tracked. No credential changed.' }

# Never accept passwords as parameters, clipboard input, command arguments or output.
$securePassword = Read-Host -Prompt ('Enter the EXISTING password for ' + $selection[3]) -AsSecureString
$passwordPointer = [IntPtr]::Zero
try {
    if ($securePassword.Length -eq 0) { throw 'Password cannot be empty.' }
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $plainPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $encodedPassword = [Uri]::EscapeDataString($plainPassword)
    $connectionUri = 'postgresql://' + $selection[3] + ':' + $encodedPassword + '@' + $expectedHostname + '/' + $selection[4] + '?sslmode=verify-full&channel_binding=require'
    $keyPattern = '(?m)^' + $selection[1] + '=[^\r\n]*'
    if (-not [regex]::IsMatch($configText, $keyPattern)) { throw 'Connection setting missing. No file written.' }
    # A callback preserves literal dollar signs/backslashes in the encoded credential.
    $newText = [regex]::Replace($configText, $keyPattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $selection[1] + '=' + $connectionUri })
    [System.IO.File]::WriteAllText($configPath, $newText, [System.Text.UTF8Encoding]::new($false))
    Write-Host 'Saved the staging URI to the ignored file. Expected-host fields unchanged. No remote operation performed.'
} finally {
    if ($passwordPointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer) }
    $plainPassword = $null
    $encodedPassword = $null
    $connectionUri = $null
    $configText = $null
    $newText = $null
    $securePassword.Dispose()
}
