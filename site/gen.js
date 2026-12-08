/* 설치 스크립트 생성기 — 장바구니의 설치 단위(units)를 받아 bash / PowerShell / Claude Code 명령을 만든다.
   unit: {m:'plugin', src:'owner/repo', mk:'marketplace', p:['plugin']} | {m:'copy', repo, path, name} | {m:'cmd', sh, label} */
(function (root) {
  const SAFE = /^[A-Za-z0-9._\/@:+ -]*$/;
  const ok = v => typeof v === 'string' && SAFE.test(v);
  const shq = s => "'" + String(s).replace(/'/g, "'\\''") + "'";
  const psq = s => "'" + String(s).replace(/'/g, "''") + "'";

  function plan(units) {
    const markets = new Map(), plugins = new Map(), copies = new Map(), cmds = new Map();
    for (const u of units) {
      if (u.m === 'plugin' && ok(u.src) && ok(u.mk)) {
        markets.set(u.src, u.mk);
        for (const p of u.p) if (ok(p)) plugins.set(p + '@' + u.mk, { p, mk: u.mk, src: u.src });
      } else if (u.m === 'copy' && ok(u.repo) && ok(u.path) && ok(u.name)) {
        copies.set(u.repo + '|' + u.path, u);
      } else if (u.m === 'cmd' && ok(u.sh)) cmds.set(u.sh, u);
    }
    return { markets: [...markets], plugins: [...plugins.values()], copies: [...copies.values()], cmds: [...cmds.values()] };
  }

  function checks(meta) {
    const auto = new Map(), manual = new Map();
    for (const c of (meta.checks || [])) {
      const key = c.cmd || c.label, m = c.cmd && ok(c.cmd) ? auto : manual;
      if (m.has(key)) { const e = m.get(key); if (!e.who.split(', ').includes(c.who)) e.who += ', ' + c.who; if (!e.label.split(' / ').includes(c.label)) e.label += ' / ' + c.label; } else m.set(key, { cmd: c.cmd, label: c.label, who: c.who });
    }
    return { auto: [...auto.values()], manual: [...manual.values()] };
  }

  function bash(units, meta) {
    const P = plan(units), L = [];
    L.push('#!/usr/bin/env bash', `# Skill Mart 설치 스크립트 — ${meta.date} · ${meta.count}개 항목`,
      '# 사용법: 이 내용을 터미널에 붙여 넣거나 install-skills.sh 로 저장 후  bash install-skills.sh', 'set -u',
      'SKILLS_DIR="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"', 'TMP="$(mktemp -d)"; trap \'rm -rf "$TMP"\' EXIT', 'OK=0; FAIL=0',
      'say(){ printf "\\n\\033[1m▶ %s\\033[0m\\n" "$1"; }', 'good(){ OK=$((OK+1)); printf "  \\033[32m✓\\033[0m %s\\n" "$1"; }',
      'bad(){ FAIL=$((FAIL+1)); printf "  \\033[31m✗\\033[0m %s\\n" "$1"; }');
    const C = checks(meta);
    if (C.auto.length || C.manual.length) {
      L.push('', 'WARN=0', 'chk(){ command -v "$1" >/dev/null 2>&1 && printf "  \\033[32m✓\\033[0m %s\\n" "$2" || { WARN=$((WARN+1)); printf "  \\033[33m⚠\\033[0m %s 없음 — %s 에 필요\\n" "$2" "$3"; }; }', 'say "필수 프로그램 확인 (없어도 설치는 계속됩니다)"');
      for (const c of C.auto) L.push(`chk ${shq(c.cmd)} ${shq(c.label)} ${shq(c.who)}`);
      for (const c of C.manual) L.push(`echo ${shq('  · 직접 확인: ' + c.label + ' — ' + c.who)}`);
    }
    if (P.copies.length) {
      L.push('', 'command -v git >/dev/null || { echo "git 이 필요합니다: https://git-scm.com"; exit 1; }', 'mkdir -p "$SKILLS_DIR"',
        'skill(){ # repo path name',
        '  local repo="$1" path="$2" name="$3" d="$TMP/${1//\\//__}"',
        '  if [ -z "$path" ]; then',
        '    rm -rf "$SKILLS_DIR/$name"; git clone -q --depth 1 "https://github.com/$repo" "$SKILLS_DIR/$name" && rm -rf "$SKILLS_DIR/$name/.git" && good "$name" || bad "$name"; return',
        '  fi',
        '  [ -d "$d" ] || git clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$repo" "$d" || { bad "$name (clone 실패)"; return; }',
        '  git -C "$d" sparse-checkout add "$path" >/dev/null 2>&1',
        '  [ -f "$d/$path/SKILL.md" ] || { bad "$name (SKILL.md 없음)"; return; }',
        '  rm -rf "$SKILLS_DIR/$name"; cp -R "$d/$path" "$SKILLS_DIR/$name" && good "$name → $SKILLS_DIR/$name" || bad "$name"',
        '}',
        'post(){ # name cmd...',
        '  local name="$1"; shift',
        '  command -v npm >/dev/null || { printf "  \\033[33m⚠\\033[0m npm 이 없어 %s 의 추가 설치를 건너뜀\\n" "$name"; return; }',
        '  ( cd "$SKILLS_DIR/$name" && for c in "$@"; do printf "    $ %s\\n" "$c"; sh -c "$c" >/dev/null 2>&1 || printf "    \\033[33m⚠\\033[0m 실패: %s\\n" "$c"; done )',
        '}', '', `say "스킬 ${P.copies.length}개 복사 → $SKILLS_DIR"`);
      for (const c of P.copies) { L.push(`skill ${shq(c.repo)} ${shq(c.path)} ${shq(c.name)}`); if (c.post && c.post.length) L.push(`post ${shq(c.name)} ${c.post.map(shq).join(' ')}`); }
    }
    if (P.plugins.length) {
      L.push('', 'if command -v claude >/dev/null; then', `  say "플러그인 ${P.plugins.length}개 설치 (Claude Code CLI)"`);
      for (const [src] of P.markets) L.push(`  claude plugin marketplace add ${shq('https://github.com/' + src)} >/dev/null 2>&1 || true`);
      for (const x of P.plugins) L.push(`  claude plugin install ${shq(x.p + '@' + x.mk)} >/dev/null 2>&1 && good ${shq(x.p + '@' + x.mk)} || bad ${shq(x.p + '@' + x.mk)}`);
      L.push('else', '  echo "Claude Code CLI(claude)가 없어 플러그인은 건너뜁니다 → https://code.claude.com"', `  FAIL=$((FAIL+${P.plugins.length}))`, 'fi');
    }
    if (P.cmds.length) {
      L.push('', `say "도구 ${P.cmds.length}개 설치"`);
      for (const c of P.cmds) L.push(`${c.sh} && good ${shq(c.label)} || bad ${shq(c.label)}`);
    }
    L.push('', 'printf "\\n완료: 성공 %s · 실패 %s\\n" "$OK" "$FAIL"', C.auto.length ? '[ "${WARN:-0}" -gt 0 ] && echo "⚠ 위에서 없다고 나온 필수 프로그램을 설치해야 해당 스킬이 제대로 동작합니다."' : ':', 'echo "Claude Code를 다시 시작하거나 세션에서 /reload-plugins 를 실행하세요."');
    return L.join('\n') + '\n';
  }

  function ps(units, meta) {
    const P = plan(units), L = [];
    L.push(`# Skill Mart 설치 스크립트 (Windows PowerShell) — ${meta.date} · ${meta.count}개 항목`,
      '$ErrorActionPreference = "Continue"',
      '$S = if ($env:CLAUDE_SKILLS_DIR) { $env:CLAUDE_SKILLS_DIR } else { Join-Path $HOME ".claude\\skills" }',
      '$T = Join-Path ([IO.Path]::GetTempPath()) ("skillmart-" + [guid]::NewGuid())', '$ok = 0; $fail = 0',
      'function Good($m) { $script:ok++; Write-Host "  OK  $m" -ForegroundColor Green }',
      'function Bad($m) { $script:fail++; Write-Host "  X   $m" -ForegroundColor Red }');
    const C = checks(meta);
    if (C.auto.length || C.manual.length) {
      L.push('$warn = 0', 'function Chk($c, $l, $w) { if (Get-Command $c -ErrorAction SilentlyContinue) { Write-Host "  OK  $l" -ForegroundColor Green } else { $script:warn++; Write-Host "  !   $l 없음 - $w 에 필요" -ForegroundColor Yellow } }', 'Write-Host "▶ 필수 프로그램 확인 (없어도 설치는 계속됩니다)"');
      for (const c of C.auto) L.push(`Chk ${psq(c.cmd)} ${psq(c.label)} ${psq(c.who)}`);
      for (const c of C.manual) L.push(`Write-Host ${psq('  · 직접 확인: ' + c.label + ' - ' + c.who)}`);
    }
    if (P.copies.length) {
      L.push('if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Write-Host "git 이 필요합니다: https://git-scm.com"; return }',
        'New-Item -ItemType Directory -Force -Path $S | Out-Null',
        'function Add-Skill($repo, $path, $name) {',
        '  $dst = Join-Path $S $name; if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }',
        '  if ($path -eq "") { git clone -q --depth 1 "https://github.com/$repo" $dst; if ($LASTEXITCODE -eq 0) { Remove-Item -Recurse -Force (Join-Path $dst ".git"); Good $name } else { Bad $name }; return }',
        '  $d = Join-Path $T ($repo -replace "/", "__")',
        '  if (-not (Test-Path $d)) { git clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$repo" $d; if ($LASTEXITCODE -ne 0) { Bad "$name (clone 실패)"; return } }',
        '  git -C $d sparse-checkout add $path 2>$null | Out-Null',
        '  $src = Join-Path $d $path',
        '  if (-not (Test-Path (Join-Path $src "SKILL.md"))) { Bad "$name (SKILL.md 없음)"; return }',
        '  Copy-Item -Recurse $src $dst; Good "$name -> $dst"', '}',
        'function Post($name, [string[]]$cmds) { if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { Write-Host "  !   npm 이 없어 $name 의 추가 설치를 건너뜀" -ForegroundColor Yellow; return }; Push-Location (Join-Path $S $name); foreach ($c in $cmds) { Write-Host "    > $c"; cmd /c $c *> $null; if ($LASTEXITCODE -ne 0) { Write-Host "    !  실패: $c" -ForegroundColor Yellow } }; Pop-Location }',
        `Write-Host "▶ 스킬 ${P.copies.length}개 복사 -> $S"`);
      for (const c of P.copies) { L.push(`Add-Skill ${psq(c.repo)} ${psq(c.path)} ${psq(c.name)}`); if (c.post && c.post.length) L.push(`Post ${psq(c.name)} @(${c.post.map(psq).join(', ')})`); }
    }
    if (P.plugins.length) {
      L.push('if (Get-Command claude -ErrorAction SilentlyContinue) {', `  Write-Host "▶ 플러그인 ${P.plugins.length}개 설치"`);
      for (const [src] of P.markets) L.push(`  claude plugin marketplace add ${psq('https://github.com/' + src)} *> $null`);
      for (const x of P.plugins) L.push(`  claude plugin install ${psq(x.p + '@' + x.mk)} *> $null; if ($LASTEXITCODE -eq 0) { Good ${psq(x.p + '@' + x.mk)} } else { Bad ${psq(x.p + '@' + x.mk)} }`);
      L.push('} else { Write-Host "Claude Code CLI(claude)가 없어 플러그인은 건너뜁니다"; $fail += ' + P.plugins.length + ' }');
    }
    if (P.cmds.length) for (const c of P.cmds) L.push(`${c.sh}; if ($LASTEXITCODE -eq 0) { Good ${psq(c.label)} } else { Bad ${psq(c.label)} }`);
    L.push('if (Test-Path $T) { Remove-Item -Recurse -Force $T }', 'Write-Host "`n완료: 성공 $ok · 실패 $fail"', 'Write-Host "Claude Code를 다시 시작하거나 /reload-plugins 를 실행하세요."');
    return L.join('\r\n') + '\r\n';
  }

  function slash(units) {
    const P = plan(units), L = [];
    if (P.plugins.length) {
      L.push('# Claude Code 세션 안에서 한 줄씩 입력하세요');
      for (const [src] of P.markets) L.push(`/plugin marketplace add https://github.com/${src}`);
      for (const x of P.plugins) L.push(`/plugin install ${x.p}@${x.mk}`);
      L.push('/reload-plugins');
    }
    if (P.copies.length || P.cmds.length) {
      if (L.length) L.push('');
      L.push('# 아래 문장을 Claude Code에 그대로 붙여 넣으면 나머지를 설치해 줍니다', '다음 GitHub 스킬 폴더들을 ~/.claude/skills/<이름> 으로 복사해 설치해줘 (git sparse clone 사용, 각 폴더에 SKILL.md 확인):');
      for (const c of P.copies) L.push(`- ${c.name}: https://github.com/${c.repo}${c.path ? '/tree/HEAD/' + c.path : ''}${c.post ? ' (복사 후 그 폴더에서: ' + c.post.join(' && ') + ')' : ''}`);
      for (const c of P.cmds) L.push(`- ${c.label}: ${c.sh}`);
    }
    return L.join('\n') + '\n';
  }

  const api = { plan, bash, ps, slash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SkillGen = api;
})(typeof window !== 'undefined' ? window : globalThis);
