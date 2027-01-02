$ErrorActionPreference = 'Continue'
$REPO = 'g:\e\Antigravity\soft\toutiao-hot'
$LOG_DIR = Join-Path $REPO 'logs'
$LOG_FILE = Join-Path $LOG_DIR 'wechat-15min-sync.log'
$LOCK_FILE = Join-Path $LOG_DIR 'wechat-15min-sync.lock'
New-Item -ItemType Directory -Force -Path $LOG_DIR | Out-Null

function Write-Log($msg) {
  $ts = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
  Add-Content -Path $LOG_FILE -Value "[$ts] $msg" -Encoding UTF8
}

# Only run during active PC hours (08:00 - 23:45)
$hr = (Get-Date).Hour
if ($hr -lt 8) {
  Write-Log "SKIP: outside active hours (hour=$hr)"
  exit 0
}

# Single-instance guard (auto-clear stale lock older than 10 min)
if (Test-Path $LOCK_FILE) {
  $age = (Get-Date) - (Get-Item $LOCK_FILE).LastWriteTime
  if ($age.TotalMinutes -lt 10) {
    Write-Log "SKIP: previous sync still running (age=$([int]$age.TotalSeconds)s)"
    exit 0
  }
  Remove-Item -Force $LOCK_FILE -ErrorAction SilentlyContinue
}
Set-Content -Path $LOCK_FILE -Value $PID -Encoding ASCII

try {
  Push-Location $REPO
  Write-Log "=== START 15-min WeChat per-video stats sync ==="

  # 0. Auto-detect current LAN IPv4 and update lan-config.json if Wi-Fi/DHCP IP changed
  $lanCfgChanged = $false
  try {
    $ipObj = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
      Where-Object { $_.InterfaceAlias -notmatch 'Loopback|vEthernet|Virtual|VMware|WSL' -and $_.IPAddress -notlike '169.254.*' -and $_.AddressState -eq 'Preferred' } |
      Sort-Object @{E={ if ($_.InterfaceAlias -match 'WLAN|Wi-Fi') { 0 } else { 1 } }} |
      Select-Object -First 1
    if ($ipObj -and $ipObj.IPAddress) {
      $curIp = $ipObj.IPAddress
      $lanCfgPath = Join-Path $REPO 'lan-config.json'
      $prevIp = ''
      if (Test-Path $lanCfgPath) {
        try { $prevIp = (Get-Content $lanCfgPath -Raw -Encoding UTF8 | ConvertFrom-Json).lanIp } catch {}
      }
      if ($curIp -ne $prevIp) {
        $wifiName = ''
        try { $wifiName = (Get-NetConnectionProfile -InterfaceAlias $ipObj.InterfaceAlias -ErrorAction SilentlyContinue | Select-Object -First 1).Name } catch {}
        $cfgObj = [ordered]@{
          lanIp = $curIp
          lanPort = 3789
          lanHost = "${curIp}:3789"
          wifiName = $wifiName
          updatedAt = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
        }
        $cfgObj | ConvertTo-Json -Depth 3 | Set-Content -Path $lanCfgPath -Encoding UTF8
        $lanCfgChanged = $true
        Write-Log "LAN_IP_UPDATED: $prevIp -> $curIp ($wifiName)"
      }
    }
  } catch {
    Write-Log "LAN_IP_CHECK_WARN: $($_.Exception.Message)"
  }

  # 1. Run read-only WeChat stats scraper (auto-kills headless chrome-profile-wechat on exit!)
  $syncOut = (& node (Join-Path $REPO 'sync-wechat-stats.mjs') 2>&1 | Out-String).Trim()
  Write-Log "SYNC_OUT: $syncOut"

  # 2. Check wechat-feedback.json status
  $fbPath = Join-Path $REPO 'wechat-feedback.json'
  $fb = Get-Content $fbPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $status = $fb.syncStatus
  Write-Log "STATUS=$status | posts=$($fb.accountOverview.totalPosts) | plays=$($fb.accountOverview.totalPlays) | likes=$($fb.accountOverview.totalLikes) | fans=$($fb.accountOverview.fansCount)"

  if ($status -eq 'ok') {
    # 3. Run per-video conversion & positive feedback attribution engine
    $pfScript = Join-Path $REPO 'cloud-wechat-engine\positive_feedback_engine.mjs'
    if (Test-Path $pfScript) {
      $pfOut = (& node $pfScript 2>&1 | Out-String).Trim()
      Write-Log "PF_OUT: $($pfOut.Substring(0, [Math]::Min(240, $pfOut.Length)))"
    }

    # 4. Push fresh per-video stats (+ lan-config.json if changed) to GitHub Pages
    $gitLock = Join-Path $REPO '.git\index.lock'
    $w = 0; while ((Test-Path $gitLock) -and ($w -lt 15)) { Start-Sleep 1; $w++ }
    git add lan-config.json wechat-feedback.json wechat-reviews.json wechat-learning-log.json cloud-wechat-engine/strategy_state.json reviews/ 2>$null
    git diff --cached --quiet
    if ($LASTEXITCODE -ne 0) {
      $stamp = (Get-Date).ToString('MM-dd HH:mm')
      git commit -m "sync(wechat): 15min live plays/likes update ($stamp)" 2>$null | Out-Null
      git -c http.sslBackend=schannel fetch origin main 2>$null | Out-Null
      git rebase --autostash origin/main 2>$null | Out-Null
      git -c http.sslBackend=schannel -c http.postBuffer=33554432 -c pack.threads=1 -c pack.windowMemory=32m -c http.version=HTTP/1.1 push origin main 2>$null | Out-Null
      Write-Log "PUSH_RC=$LASTEXITCODE"
    } else {
      Write-Log "NO_DIFF: metrics unchanged since last push"
    }
  } elseif ($lanCfgChanged) {
    $gitLock = Join-Path $REPO '.git\index.lock'
    $w = 0; while ((Test-Path $gitLock) -and ($w -lt 15)) { Start-Sleep 1; $w++ }
    git add lan-config.json 2>$null
    git diff --cached --quiet
    if ($LASTEXITCODE -ne 0) {
      $stamp = (Get-Date).ToString('MM-dd HH:mm')
      git commit -m "chore(lan): auto-sync PC WLAN IP ($stamp)" 2>$null | Out-Null
      git -c http.sslBackend=schannel fetch origin main 2>$null | Out-Null
      git rebase --autostash origin/main 2>$null | Out-Null
      git -c http.sslBackend=schannel -c http.postBuffer=33554432 -c pack.threads=1 -c pack.windowMemory=32m -c http.version=HTTP/1.1 push origin main 2>$null | Out-Null
      Write-Log "LAN_IP_PUSH_RC=$LASTEXITCODE"
    }
  } elseif ($status -eq 'login_expired') {
    Write-Log "ACTION_NEEDED: WeChat session expired (errCode=300333). Waiting for user 1-time QR scan via 首次登录视频号.bat or 打开视频号助手发片.bat."
  } else {
    Write-Log "INFO: status=$status (skipped push)"
  }

  # 5. Trim log file to last 300 lines so it never grows unbounded
  if ((Test-Path $LOG_FILE) -and ((Get-Item $LOG_FILE).Length -gt 120000)) {
    $tail = Get-Content $LOG_FILE -Tail 250 -Encoding UTF8
    Set-Content -Path $LOG_FILE -Value $tail -Encoding UTF8
  }
} catch {
  Write-Log "ERROR: $($_.Exception.Message)"
} finally {
  # Guarantee ZERO lingering headless WeChat Chrome processes in RAM!
  Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like '*chrome-profile-wechat*' -and $_.CommandLine -like '*--headless*' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Pop-Location -ErrorAction SilentlyContinue
  Remove-Item -Force $LOCK_FILE -ErrorAction SilentlyContinue
  Write-Log "=== END 15-min sync (0 MB background Chrome left) ==="
}
