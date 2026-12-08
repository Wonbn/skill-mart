# Claude 마트 (skill-mart)

Claude 스킬·플러그인을 쇼핑하듯 담아서 한 번에 설치하는 정적 웹사이트입니다. 글꼴은 Nunito + 나눔스퀘어라운드(둘 다 SIL OFL, 상업 사용 가능)를 씁니다. 서버·DB·로그인이 없어서 무료 정적 호스팅에 그대로 올라갑니다.

```
site/            ← 배포되는 웹사이트 (이 폴더만 올리면 됨)
  index.html     화면과 스타일
  app.js         카드, 필터, 검색, 장바구니, 흔들림 인터랙션
  gen.js         장바구니 → 설치 스크립트(bash / PowerShell / Claude Code 명령) 생성
  guides.js      필수·추천 프로그램별 ‘설치 확인 → 설치 방법’ 안내 (macOS·Windows·Linux)
  catalog.json   스킬 카탈로그 (83개 항목, 하위 스킬 1,700여 개)
tools/update-stars.mjs      GitHub 별 개수·최근 커밋 갱신
.github/workflows/pages.yml GitHub Pages 자동 배포 + 매일 GitHub 정보 갱신
data-pipeline/   카탈로그를 만든 스크립트(curate.py = 설명·태그 원본)
```

## 무료 배포 — GitHub Pages (권장)

1. GitHub에서 새 저장소를 만듭니다 (예: `skill-mart`, Public).
2. 이 폴더 내용을 그대로 push 합니다.
   ```bash
   git init && git add . && git commit -m "Skill Mart"
   git branch -M main
   git remote add origin https://github.com/<내아이디>/skill-mart.git
   git push -u origin main
   ```
3. 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꿉니다.
4. **Actions** 탭에서 `Deploy Skill Mart` 가 끝나면 `https://<내아이디>.github.io/skill-mart/` 로 열립니다.

이후 매일 03:17(KST)에 별 개수·최근 커밋·보관 여부가 자동 갱신되고(상세 화면을 열면 그 저장소는 GitHub API로 실시간 값을 다시 받아 보여 줍니다), `site/` 를 고쳐 push 하면 바로 재배포됩니다.

### 대안: Cloudflare Pages (GitHub 없이 끌어다 놓기)
Cloudflare 대시보드 → Workers & Pages → Create → Pages → **Upload assets** → `site` 폴더를 끌어다 놓기. 대역폭 무제한·무료입니다. (별 개수 자동 갱신은 GitHub Pages 쪽에만 있습니다.)

## 로컬에서 보기
```bash
cd site && python3 -m http.server 8000   # http://localhost:8000
```
`index.html` 을 더블클릭하면 브라우저 보안 때문에 catalog.json 을 못 읽으니 꼭 서버로 여세요.

## 설치는 어떻게 동작하나
웹페이지는 사용자 컴퓨터에 파일을 쓸 수 없으므로, 장바구니를 실행 가능한 스크립트로 바꿔 줍니다.
- 플러그인: `claude plugin marketplace add <repo>` → `claude plugin install <plugin>@<marketplace>`
- 단일 스킬 폴더: git sparse clone 후 `~/.claude/skills/<이름>` 으로 복사 (`CLAUDE_SKILLS_DIR` 로 경로 변경 가능)
- 앱·도구: 스킬이 아니므로 GitHub 링크만 제공 (yt-dlp, Whisper 는 pip 명령 포함)
- 필수 프로그램(⚠ 필수): 스크립트가 시작할 때 `command -v` 로 있는지 확인하고, 없으면 어떤 스킬에 필요한지 알려 줍니다(설치는 계속 진행)
- 추가 설치가 필요한 스킬(teardown, cutaway, sketch-to-3d)은 복사 후 그 폴더에서 `npm install`, `npx playwright install chromium` 을 실행합니다

## 스킬 추가하기
`data-pipeline/curate.py` 의 `C`(설명·태그)와 `R`(필수·추천 프로그램)에 항목을 추가하고 `build.py` 를 돌리면 catalog.json 이 다시 만들어집니다(저장소를 clone 해 SKILL.md 를 읽는 방식). 간단히 하려면 `site/catalog.json` 의 `items` 배열에 같은 형식으로 직접 넣어도 됩니다.
