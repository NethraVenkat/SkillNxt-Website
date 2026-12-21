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
    $operatorValidator = $null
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
        $operatorStart.RedirectStandardOutput = $true
        $operatorStart.RedirectStandardError = $true
        $operatorProcess = [Diagnostics.Process]::new()
        $operatorProcess.StartInfo = $operatorStart
        if (-not $operatorProcess.Start()) { throw 'Client did not start.' }
        $operatorOutputTask = $operatorProcess.StandardOutput.ReadToEndAsync()
        $operatorErrorTask = $operatorProcess.StandardError.ReadToEndAsync()
        Write-Host 'Complete normal Vercel email sign-in, then click Approve request in the browser.'
        $operatorProcess.StandardInput.WriteLine($operatorPacket)
        $operatorProcess.StandardInput.Close()
        $operatorPacket = $null
        $operatorPlain = $null
        if ($operatorPointer -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($operatorPointer)
            $operatorPointer = [IntPtr]::Zero
        }
        if ($operatorSecure) { $operatorSecure.Dispose(); $operatorSecure = $null }
        if (-not $operatorProcess.WaitForExit(600000)) { throw 'Operator timed out; no retry permitted.' }
        $operatorOutput = $operatorOutputTask.GetAwaiter().GetResult()
        # Never print raw child stderr or unvalidated stdout.
        $null = $operatorErrorTask.GetAwaiter().GetResult()
        $operatorExitCode = $operatorProcess.ExitCode
        $operatorValidationStart = [Diagnostics.ProcessStartInfo]::new()
        $operatorValidationStart.FileName = $operatorNode
        $operatorValidationStart.Arguments = '"' + $operatorScript + '" validate-result'
        $operatorValidationStart.UseShellExecute = $false
        $operatorValidationStart.RedirectStandardInput = $true
        $operatorValidationStart.RedirectStandardOutput = $true
        $operatorValidationStart.RedirectStandardError = $true
        $operatorValidator = [Diagnostics.Process]::new()
        $operatorValidator.StartInfo = $operatorValidationStart
        if (-not $operatorValidator.Start()) { throw 'Result validator unavailable.' }
        $operatorValidatedTask = $operatorValidator.StandardOutput.ReadToEndAsync()
        $operatorValidatorErrorTask = $operatorValidator.StandardError.ReadToEndAsync()
        $operatorValidator.StandardInput.WriteLine($operatorOutput)
        $operatorValidator.StandardInput.Close()
        $operatorOutput = $null
        if (-not $operatorValidator.WaitForExit(15000)) { throw 'Result validation timed out.' }
        $operatorValidated = $operatorValidatedTask.GetAwaiter().GetResult()
        $null = $operatorValidatorErrorTask.GetAwaiter().GetResult()
        $operatorResult = $operatorValidated | ConvertFrom-Json -ErrorAction Stop
        if ($operatorResult.mode -ne $Mode -or $operatorResult.result -notin @('PASS','FAIL')) { throw 'Invalid operation result.' }
        if ($operatorResult.result -eq 'PASS' -and ($operatorExitCode -ne 0 -or $operatorValidator.ExitCode -ne 0)) { throw 'Contradictory operation result.' }
        $operatorEvidenceDir = Join-Path (Split-Path $PSScriptRoot -Parent) 'skillnxt-final-audit'
        [IO.Directory]::CreateDirectory($operatorEvidenceDir) | Out-Null
        $operatorEvidenceFile = Join-Path $operatorEvidenceDir ('operator-result-' + [Guid]::NewGuid().ToString() + '.json')
        [IO.File]::WriteAllText($operatorEvidenceFile, $operatorValidated, [Text.Encoding]::UTF8)
        Write-Host $operatorValidated
        Write-Host ('Sanitized result saved: ' + $operatorEvidenceFile)
        if ($operatorResult.result -ne 'PASS' -or $operatorExitCode -ne 0) { throw 'Validated operator result failed.' }
    }
    catch { Write-Host 'STOP: Operator setup or result failed. Raw errors suppressed; inspect state before retrying.'; exit 1 }
    finally {
        if ($operatorPointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($operatorPointer) }
        if ($operatorSecure) { $operatorSecure.Dispose() }
        if ($operatorProcess) {
            try { if (-not $operatorProcess.HasExited) { $operatorProcess.Kill() } } catch {}
            $operatorProcess.Dispose()
        }
        if ($operatorValidator) {
            try { if (-not $operatorValidator.HasExited) { $operatorValidator.Kill() } } catch {}
            $operatorValidator.Dispose()
        }
        $operatorSecure = $null
        $operatorPlain = $null
        $operatorPacket = $null
    }
}
