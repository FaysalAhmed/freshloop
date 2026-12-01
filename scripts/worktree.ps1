<#
.SYNOPSIS
    Manage Git worktrees for the FreshLoop repository under .worktrees/.
.DESCRIPTION
    Creates, lists, removes, and prunes linked Git worktrees anchored at the
    primary repository's .worktrees/ directory. Compatible with Windows
    PowerShell 5.1+ and PowerShell 7+.
#>
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet('new', 'list', 'remove', 'prune', 'help')]
    [string]$Action = 'help',

    [Parameter(Position = 1)]
    [string]$Branch,

    [Parameter(Position = 2)]
    [string]$Base = 'main',

    [switch]$Force,

    [switch]$DeleteBranch
)

# Keep native git progress output on stderr from triggering terminating errors
# when the caller's session has $ErrorActionPreference = 'Stop'.
$ErrorActionPreference = 'Continue'

function Show-Usage {
    @"
FreshLoop Git Worktree Helper

Usage:
  .\scripts\worktree.ps1 <action> [branch] [base] [-Force] [-DeleteBranch]

Actions:
  new <branch> [base]   Create a worktree under .worktrees/<branch-slug>
                        (default base: main)
  list                  List all active worktrees
  remove <branch>       Remove a worktree (accepts branch or folder name)
  prune                 Prune stale worktree metadata
  help                  Show this help message

Options:
  -Force                Force worktree removal (--force) and branch delete (-D)
  -DeleteBranch         Also delete the local branch when removing a worktree

Examples:
  .\scripts\worktree.ps1 new feat/storefront
  .\scripts\worktree.ps1 new fix/basket-total main
  .\scripts\worktree.ps1 list
  .\scripts\worktree.ps1 remove feat/storefront -DeleteBranch
  .\scripts\worktree.ps1 prune
"@
}

function Fail-WithMessage {
    param([string]$Message)
    Write-Error $Message
    exit 1
}

function Get-PrimaryRepoRoot {
    $commonDirRaw = (& git rev-parse --git-common-dir 2>$null)
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($commonDirRaw)) {
        Fail-WithMessage 'Current directory is not inside a Git repository.'
    }

    $commonDirTrimmed = $commonDirRaw.Trim()
    if ([System.IO.Path]::IsPathRooted($commonDirTrimmed)) {
        $resolvedCommonDir = [System.IO.Path]::GetFullPath($commonDirTrimmed)
    }
    else {
        $combined = Join-Path (Get-Location).Path $commonDirTrimmed
        $resolvedCommonDir = [System.IO.Path]::GetFullPath($combined)
    }

    return (Split-Path -Parent $resolvedCommonDir)
}

function ConvertTo-WorktreeFolderName {
    param([string]$Name)

    if ([string]::IsNullOrWhiteSpace($Name)) {
        Fail-WithMessage 'Branch or folder name cannot be empty.'
    }

    $trimmed = $Name.Trim()
    if ($trimmed -eq '.' -or $trimmed -eq '..' -or $trimmed.Contains('..')) {
        Fail-WithMessage "Invalid branch or folder name: '$Name'."
    }

    $slug = $trimmed -replace '[/\\]+', '-'
    $slug = $slug.Trim('-')
    if ([string]::IsNullOrWhiteSpace($slug)) {
        Fail-WithMessage "Invalid branch or folder name: '$Name'."
    }

    $invalidChars = [System.IO.Path]::GetInvalidFileNameChars()
    foreach ($ch in $slug.ToCharArray()) {
        if ($invalidChars -contains $ch) {
            Fail-WithMessage "Branch or folder name contains invalid path character '$ch': '$Name'."
        }
    }

    return $slug
}

if ($Action -eq 'help') {
    Show-Usage
    exit 0
}

$PrimaryRoot = Get-PrimaryRepoRoot
$WorktreesDir = Join-Path $PrimaryRoot '.worktrees'

switch ($Action) {
    'list' {
        & git -C $PrimaryRoot worktree list
        exit $LASTEXITCODE
    }

    'prune' {
        & git -C $PrimaryRoot worktree prune -v
        exit $LASTEXITCODE
    }

    'new' {
        if ([string]::IsNullOrWhiteSpace($Branch)) {
            Fail-WithMessage 'Missing required <branch> argument. Run ".\scripts\worktree.ps1 help" for usage.'
        }

        & git -C $PrimaryRoot rev-parse --verify HEAD *> $null
        if ($LASTEXITCODE -ne 0) {
            Fail-WithMessage 'Repository has no commits yet. Create an initial commit on main before adding worktrees.'
        }

        & git -C $PrimaryRoot check-ignore -q .worktrees/ *> $null
        if ($LASTEXITCODE -ne 0) {
            Write-Warning '.worktrees is not ignored by Git. Add ".worktrees/" to .gitignore so worktrees stay untracked.'
        }

        if (-not (Test-Path -LiteralPath $WorktreesDir)) {
            New-Item -ItemType Directory -Path $WorktreesDir -Force | Out-Null
        }

        $folderName = ConvertTo-WorktreeFolderName -Name $Branch
        $targetPath = Join-Path $WorktreesDir $folderName

        if (Test-Path -LiteralPath $targetPath) {
            Fail-WithMessage "Worktree target path already exists: $targetPath"
        }

        & git -C $PrimaryRoot show-ref --verify --quiet "refs/heads/$Branch"
        $hasLocalBranch = ($LASTEXITCODE -eq 0)

        if ($hasLocalBranch) {
            & git -C $PrimaryRoot worktree add $targetPath $Branch
            if ($LASTEXITCODE -ne 0) {
                Fail-WithMessage "Failed to create worktree for existing local branch '$Branch'."
            }
        }
        else {
            & git -C $PrimaryRoot show-ref --verify --quiet "refs/remotes/origin/$Branch"
            $hasRemoteBranch = ($LASTEXITCODE -eq 0)

            if ($hasRemoteBranch) {
                & git -C $PrimaryRoot worktree add --track -b $Branch $targetPath "origin/$Branch"
                if ($LASTEXITCODE -ne 0) {
                    Fail-WithMessage "Failed to create worktree tracking 'origin/$Branch'."
                }
            }
            else {
                & git -C $PrimaryRoot worktree add -b $Branch $targetPath $Base
                if ($LASTEXITCODE -ne 0) {
                    Fail-WithMessage "Failed to create worktree for new branch '$Branch' from '$Base'."
                }
            }
        }

        $sourceEnvLocal = Join-Path $PrimaryRoot '.env.local'
        $targetEnvLocal = Join-Path $targetPath '.env.local'
        $copiedEnvLocal = $false
        if ((Test-Path -LiteralPath $sourceEnvLocal) -and -not (Test-Path -LiteralPath $targetEnvLocal)) {
            Copy-Item -LiteralPath $sourceEnvLocal -Destination $targetEnvLocal
            $copiedEnvLocal = $true
        }

        Write-Host ''
        Write-Host "Created worktree:"
        Write-Host "  Branch : $Branch"
        Write-Host "  Path   : $targetPath"
        if ($copiedEnvLocal) {
            Write-Host '  Env    : Copied .env.local from primary repository root'
        }
        Write-Host ''
        Write-Host 'Next steps:'
        Write-Host "  Set-Location `"$targetPath`""
        if (Test-Path -LiteralPath (Join-Path $targetPath 'package.json')) {
            Write-Host '  npm install'
        }
        exit 0
    }

    'remove' {
        if ([string]::IsNullOrWhiteSpace($Branch)) {
            Fail-WithMessage 'Missing required <branch> argument. Run ".\scripts\worktree.ps1 help" for usage.'
        }

        $folderName = ConvertTo-WorktreeFolderName -Name $Branch
        $targetPath = Join-Path $WorktreesDir $folderName

        $resolvedWorktreesDir = [System.IO.Path]::GetFullPath($WorktreesDir)
        $resolvedTargetPath = [System.IO.Path]::GetFullPath($targetPath)
        $resolvedPrimaryRoot = [System.IO.Path]::GetFullPath($PrimaryRoot)

        if ($resolvedTargetPath -eq $resolvedPrimaryRoot -or -not $resolvedTargetPath.StartsWith($resolvedWorktreesDir + [System.IO.Path]::DirectorySeparatorChar, [System.StringComparison]::OrdinalIgnoreCase)) {
            Fail-WithMessage "Refusing to remove path outside .worktrees/: $resolvedTargetPath"
        }

        if (-not (Test-Path -LiteralPath $resolvedTargetPath)) {
            Fail-WithMessage "Worktree directory not found: $resolvedTargetPath"
        }

        $resolvedBranch = (& git -C $resolvedTargetPath branch --show-current 2>$null)
        if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($resolvedBranch)) {
            $resolvedBranch = $resolvedBranch.Trim()
        }
        else {
            $resolvedBranch = $null
        }

        if ($Force) {
            & git -C $PrimaryRoot worktree remove --force $resolvedTargetPath
        }
        else {
            & git -C $PrimaryRoot worktree remove $resolvedTargetPath
        }

        if ($LASTEXITCODE -ne 0) {
            Fail-WithMessage "Failed to remove worktree '$resolvedTargetPath'. Retry with -Force if there are uncommitted changes."
        }

        Write-Host "Removed worktree: $resolvedTargetPath"

        if ($DeleteBranch) {
            if ([string]::IsNullOrWhiteSpace($resolvedBranch)) {
                Write-Warning 'Worktree was in detached HEAD state; skipping branch deletion.'
            }
            elseif ($resolvedBranch -eq 'main' -or $resolvedBranch -eq 'master') {
                Write-Warning "Refusing to delete protected branch '$resolvedBranch'."
            }
            else {
                $deleteFlag = '-d'
                if ($Force) {
                    $deleteFlag = '-D'
                }
                & git -C $PrimaryRoot branch $deleteFlag $resolvedBranch
                if ($LASTEXITCODE -ne 0) {
                    Fail-WithMessage "Worktree removed, but failed to delete branch '$resolvedBranch'. Use -Force to delete an unmerged branch."
                }
                Write-Host "Deleted branch: $resolvedBranch"
            }
        }

        exit 0
    }
}
