param(
    [ValidateSet('probe','bearer-probe','simulate','retry','duplicate')]
    [string]$Mode = 'probe'
)
& {
    $ErrorActionPreference = 'Stop'
    $operatorSecure = $null
    $operatorPlain = $null
    $operatorPointer = [IntPtr]::Zero
    $operatorPacket = $null
    $operatorProcess = $null
    try {
        if ($env:DEBUG -or $env:PWDEBUG -or $env:NODE_OPTIONS -or $env:NODE_DEBUG) {
            throw 'Debug environment is not permitted.'
        }
        Write-Host 'Pinned SkillNxT staging operator. No automatic retry.'
        Write-Host ('Requested mode: ' + $Mode)
        $operatorConfirm = Read-Host ('Type ' + $Mode.ToUpperInvariant() + ' to authorize this reviewed operation')
        if ($operatorConfirm -cne $Mode.ToUpperInvariant()) {
            Write-Host 'Cancelled. No client launched.'
            return
        }
        if ($Mode -ne 'probe') {
            $operatorSecure = Read-Host 'Enter the replacement staging CRON_SECRET (masked)' -AsSecureString
            $operatorPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($operatorSecure)
            $operatorPlain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($operatorPointer)
            if ($operatorPlain -cnotmatch '^[a-f0-9]{64}$') { throw 'Unexpected credential format.' }
        }
        $operatorPacket = @{secret=$operatorPlain} | ConvertTo-Json -Compress
        $operatorNode = (Get-Command node.exe -ErrorAction Stop).Source
        $operatorScript = Join-Path $PSScriptRoot 'notification-operator.mjs'
        $operatorStart = [Diagnostics.ProcessStartInfo]::new()
        $operatorStart.FileName = $operatorNode
        $operatorStart.Arguments = '"' + $operatorScript + '" ' + $Mode
        $operatorStart.UseShellExecute = $false
        $operatorStart.RedirectStandardInput = $true
        # Output is limited by the Node client to sanitized status messages.
        $operatorProcess = [Diagnostics.Process]::new()
        $operatorProcess.StartInfo = $operatorStart
        if (-not $operatorProcess.Start()) { throw 'Client did not start.' }
        $operatorProcess.StandardInput.WriteLine($operatorPacket)
        $operatorProcess.StandardInput.Close()
        $operatorPacket = $null
        $operatorPlain = $null
        if ($operatorPointer -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($operatorPointer)
            $operatorPointer = [IntPtr]::Zero
        }
        if ($operatorSecure) { $operatorSecure.Dispose(); $operatorSecure = $null }
        $operatorProcess.WaitForExit()
        if ($operatorProcess.ExitCode -ne 0) { Write-Host 'Client stopped. Do not retry automatically.' }
    }
    catch { Write-Host 'STOP: Operator setup failed. Raw errors suppressed; inspect state before retrying.' }
    finally {
        if ($operatorPointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($operatorPointer) }
        if ($operatorSecure) { $operatorSecure.Dispose() }
        if ($operatorProcess) {
            try { if (-not $operatorProcess.HasExited) { $operatorProcess.Kill() } } catch {}
            $operatorProcess.Dispose()
        }
        $operatorSecure = $null
        $operatorPlain = $null
        $operatorPacket = $null
    }
}
