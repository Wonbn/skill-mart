# 앱·도구 설치 방법 — 각 저장소 README(2026-12 기준)에서 확인한 명령만 기재.
# steps: (os, 설명, 명령|None, 링크|None)  os: all · unix(macOS+Linux) · mac · win · lin
# u: 장바구니 스크립트용 — cmd(sh=macOS·Linux, ps=Windows, 없으면 그 OS는 안내만) | manual(직접 할 일)

def cmd(label, sh=None, ps=None, note=None, url=None, show=None):
    return {k: v for k, v in dict(m='cmd', label=label, sh=sh, ps=ps, note=note, url=url, show=show).items() if v is not None or k in ('sh', 'ps')}

def manual(label, note, url=None):
    return {k: v for k, v in dict(m='manual', label=label, note=note, url=url).items() if v is not None}

REL = lambda repo: f"https://github.com/{repo}/releases/latest"

HOW = {
"omniroute": dict(
  steps=[("all", "npm으로 전역 설치", "npm install -g --ignore-scripts --include=optional omniroute", None),
         ("all", "서버 실행 → 브라우저에서 http://localhost:20128 대시보드를 열어 비밀번호와 프로바이더를 설정", "omniroute", None),
         ("all", "Docker로 돌리고 싶다면 (Node.js 불필요)", "docker run -d -p 20128:20128 -v omniroute-data:/app/data cheaperinference/omniroute:latest", None),
         ("mac", "메뉴 막대 앱으로 쓰고 싶다면", "brew install --cask zoispag/tap/omniroute-tray", None)],
  u=[cmd("OmniRoute", sh="npm install -g --ignore-scripts --include=optional omniroute", ps="npm install -g --ignore-scripts --include=optional omniroute", note="설치 후 omniroute 를 실행하고 http://localhost:20128 에서 설정")]),
"freellmapi": dict(
  steps=[("unix", "설치 스크립트 실행 (다시 실행해도 안전)", "curl -fsSL https://freellmapi.co/install.sh | bash", None),
         ("win", "Microsoft Store 앱이 가장 쉬움 (또는 Releases의 .exe 설치 파일)", "winget install --id 9PBN6G8K2B7F --source msstore --accept-package-agreements --accept-source-agreements", "https://apps.microsoft.com/detail/9PBN6G8K2B7F"),
         ("all", "브라우저에서 http://localhost:3001 을 열어 대시보드 계정을 만들고 무료 API 키들을 등록", None, None),
         ("all", "Claude Code를 FreeLLMAPI에 연결 (대시보드의 통합 키 사용)", "npx freellmapi setup-claude --url http://localhost:3001 --api-key 통합키", None)],
  u=[cmd("FreeLLMAPI", sh="curl -fsSL https://freellmapi.co/install.sh | bash", ps="winget install --id 9PBN6G8K2B7F --source msstore --accept-package-agreements --accept-source-agreements", note="설치 후 http://localhost:3001 에서 계정 생성")]),
"magpie": dict(
  steps=[("unix", "설치 스크립트 실행", "curl -fsSL https://usemagpie.ai/install.sh | sh", None),
         ("win", "usemagpie.ai 에서 Windows 앱을 내려받아 설치", None, "https://usemagpie.ai"),
         ("all", "앱에서 Providers → Add provider 로 키를 넣거나 구독으로 로그인. 터미널에서도 가능:", "magpie provider add deepseek 내_API_키", None),
         ("all", "Claude Code를 다른 모델로 실행하는 예", "magpie claude deepseek/deepseek-v4-pro", None)],
  u=[cmd("magpie", sh="curl -fsSL https://usemagpie.ai/install.sh | sh", note="Windows는 usemagpie.ai 에서 앱 다운로드", url="https://usemagpie.ai")]),
"spec-kit": dict(
  steps=[("all", "uv로 specify CLI 설치", "uv tool install specify-cli", None),
         ("all", "새 프로젝트를 Claude Code용으로 초기화", "specify init 내프로젝트 --integration claude", None)],
  u=[cmd("Spec Kit (specify)", sh="uv tool install specify-cli", ps="uv tool install specify-cli", note="프로젝트에서 specify init 이름 --integration claude")]),
"t3code": dict(
  steps=[("mac", "Homebrew", "brew install --cask t3-code", None),
         ("win", "winget (또는 scoop install extras/t3code)", "winget install T3Tools.T3Code", None),
         ("unix", "설치 스크립트 (macOS·Linux)", "curl -fsSL https://t3.codes/install.sh | sh", None),
         ("win", "PowerShell 설치 스크립트", "irm https://t3.codes/install.ps1 | iex", None),
         ("all", "설치 없이 한 번 써 보기", "npx t3@latest", None)],
  u=[cmd("T3 Code", sh="curl -fsSL https://t3.codes/install.sh | sh", ps="winget install T3Tools.T3Code")]),
"awesome-design-md": dict(
  steps=[("all", "getdesign.md 또는 저장소의 design-md 폴더에서 원하는 사이트를 고릅니다 (134개)", None, "https://github.com/VoltAgent/awesome-design-md/tree/main/design-md"),
         ("unix", "작업 중인 프로젝트 폴더에서 DESIGN.md 받기 (airbnb 자리에 사이트 폴더 이름)", "curl -fsSL https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/airbnb/DESIGN.md -o DESIGN.md", None),
         ("win", "PowerShell에서는 curl.exe 로", "curl.exe -fsSL https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/airbnb/DESIGN.md -o DESIGN.md", None),
         ("all", "Claude에게 “DESIGN.md 스타일로 페이지를 만들어줘”라고 요청", None, None)],
  u=[manual("Awesome DESIGN.md", "프로젝트 폴더마다 원하는 사이트의 DESIGN.md 를 받아 둡니다 (상세 페이지의 명령 참고)", "https://getdesign.md")]),
"threeui": dict(
  steps=[("all", "React 프로젝트 폴더에서 패키지 설치", "npm install @designcodeio/threeui", None),
         ("all", "컴포넌트와 공용 스타일을 import 해서 사용 (예: AtTheHorizon)", "import { AtTheHorizon } from \"@designcodeio/threeui\"; import \"@designcodeio/threeui/style.css\";", None)],
  u=[manual("ThreeUI", "React 프로젝트 폴더에서  npm install @designcodeio/threeui", "https://github.com/MengTo/threeui")]),
"craft-anything": dict(
  steps=[("mac", "Releases에서 craft-anything-버전-macos-universal.dmg 를 받아 설치 (0.2.0 이후 CLI 포함)", None, REL("storytold/craft-anything")),
         ("win", "Releases에서 craft-anything-버전-windows-x64.msi (ARM PC는 arm64.msi) 설치", None, REL("storytold/craft-anything")),
         ("lin", "Releases의 .AppImage 를 실행 권한 주고 실행, 또는 .flatpak 을 설치", "flatpak install --user craft-anything-버전-linux-x86_64.flatpak", REL("storytold/craft-anything")),
         ("all", "소스에서 CLI만 빌드하려면 (Rust 필요)", "git clone https://github.com/storytold/craft-anything && cd craft-anything && cargo install --path apps/craft-anything-cli", None)],
  u=[manual("Craft Anything", "Releases에서 운영체제에 맞는 설치 파일(dmg·msi·AppImage)을 받아 설치", REL("storytold/craft-anything"))]),
"voicestudio": dict(
  steps=[("mac", "Homebrew", "brew tap debpalash/tap && brew install --cask debpalash/tap/voicestudio", None),
         ("unix", "설치 스크립트 (macOS·Linux)", "curl -fsSL https://voicestudio.sh/install | sh", None),
         ("win", "PowerShell 설치 스크립트", "irm https://voicestudio.sh/install.ps1 | iex", None),
         ("all", "또는 Releases에서 DMG·Windows 설치 파일 다운로드", None, REL("debpalash/VoiceStudio"))],
  u=[cmd("VoiceStudio", sh="curl -fsSL https://voicestudio.sh/install | sh", ps="irm https://voicestudio.sh/install.ps1 | iex")]),
"openwhispr": dict(
  steps=[("mac", "Homebrew (x86_64 Linux에서도 가능)", "brew install --cask openwhispr", None),
         ("win", "Releases에서 .exe 설치 파일 다운로드", None, REL("OpenWhispr/openwhispr")),
         ("lin", "Releases에서 .AppImage 또는 .deb 다운로드", None, REL("OpenWhispr/openwhispr"))],
  u=[cmd("OpenWhispr", sh="brew install --cask openwhispr", note="Windows·Linux(brew 없음)는 Releases에서 설치 파일 다운로드", url=REL("OpenWhispr/openwhispr"))]),
"cap": dict(
  steps=[("all", "cap.so/download 에서 macOS·Windows·Linux 앱 다운로드", None, "https://cap.so/download"),
         ("all", "Cap Web을 직접 서버에 올리려면 (Docker 필요)", "git clone https://github.com/CapSoftware/Cap.git && cd Cap && docker compose up -d", None)],
  u=[manual("Cap", "cap.so/download 에서 운영체제에 맞는 앱을 받아 설치", "https://cap.so/download")]),
"open-generative-ai": dict(
  steps=[("mac", "Apple Silicon은 arm64.dmg, Intel은 .dmg 다운로드", None, REL("Anil-matcha/Open-Generative-AI")),
         ("win", "Open Generative AI Setup .exe 다운로드", None, REL("Anil-matcha/Open-Generative-AI")),
         ("lin", ".AppImage (chmod +x 후 실행) 또는 .deb 설치 — AppImage가 안 뜨면 libfuse2 설치", "sudo apt install libfuse2", REL("Anil-matcha/Open-Generative-AI"))],
  u=[manual("Open Generative AI", "Releases에서 운영체제에 맞는 데스크톱 앱(dmg·exe·AppImage) 다운로드", REL("Anil-matcha/Open-Generative-AI"))]),
"postiz-app": dict(
  steps=[("all", "가장 쉬운 방법: postiz.com 클라우드에 가입하고 채널 연결", None, "https://postiz.com"),
         ("unix", "셀프호스팅: 공식 docker-compose.yaml 받기", "curl -fsSLO https://raw.githubusercontent.com/gitroomhq/postiz-app/main/docker-compose.yaml", None),
         ("all", "파일에서 JWT_SECRET 을 임의 문자열로, MAIN_URL·FRONTEND_URL 을 내 주소로 바꾼 뒤 실행 → http://localhost:4007", "docker compose up -d", None)],
  u=[manual("Postiz", "postiz.com 클라우드 가입, 또는 docker-compose.yaml 로 셀프호스팅 (상세 페이지 참고)", "https://postiz.com")]),
"chatwoot": dict(
  steps=[("unix", "설치할 폴더에서 환경 파일과 compose 파일 받기", "wget -O .env https://raw.githubusercontent.com/chatwoot/chatwoot/develop/.env.example && wget -O docker-compose.yaml https://raw.githubusercontent.com/chatwoot/chatwoot/develop/docker-compose.production.yaml", None),
         ("all", ".env 와 docker-compose.yaml 에서 Postgres·Redis 비밀번호를 같은 값으로 설정한 뒤 DB 준비", "docker compose run --rm rails bundle exec rails db:chatwoot_prepare", None),
         ("all", "실행 → http://localhost:3000 (외부 공개는 Nginx 등 리버스 프록시 필요)", "docker compose up -d", None)],
  u=[manual("Chatwoot", "Docker Compose 셀프호스팅 — .env·compose 파일 받기 → DB 준비 → 실행 (상세 페이지 참고)", "https://developers.chatwoot.com/self-hosted/deployment/docker")]),
"agency-agents": dict(
  steps=[("unix", "에이전트들을 Claude Code(~/.claude/agents)에 설치", "git clone --depth 1 https://github.com/msitarzewski/agency-agents && cd agency-agents && ./scripts/install.sh --tool claude-code", None),
         ("win", "Windows는 Git Bash 또는 WSL에서 위 명령을 실행", None, None),
         ("mac", "데스크톱 앱으로 쓰려면", "brew install --cask msitarzewski/agency-agents/agency-agents", None)],
  u=[cmd("The Agency (에이전트)", sh='git clone -q --depth 1 https://github.com/msitarzewski/agency-agents "$TMP/agency-agents" && "$TMP/agency-agents/scripts/install.sh" --tool claude-code',
         show="git clone --depth 1 https://github.com/msitarzewski/agency-agents && cd agency-agents && ./scripts/install.sh --tool claude-code",
         note="Windows는 Git Bash·WSL에서: git clone https://github.com/msitarzewski/agency-agents && cd agency-agents && ./scripts/install.sh --tool claude-code")]),
"ghidra": dict(
  steps=[("all", "JDK 25 (64-bit) 를 먼저 설치 — 아래 ‘설치 전에 필요해요’의 확인·설치 방법 참고", None, "https://adoptium.net/temurin/releases"),
         ("all", "Releases의 Assets에서 ghidra_버전_PUBLIC_날짜.zip 을 받아 압축 해제 (Source Code 파일 아님, 기존 설치 위에 풀지 말 것)", None, REL("NationalSecurityAgency/ghidra")),
         ("unix", "압축 푼 폴더에서 실행", "./ghidraRun", None),
         ("win", "압축 푼 폴더에서 실행", "ghidraRun.bat", None)],
  u=[manual("Ghidra", "JDK 25 설치 → Releases에서 zip 받아 압축 해제 → ghidraRun 실행", REL("NationalSecurityAgency/ghidra"))]),
"appflowy": dict(
  steps=[("all", "Releases에서 macOS·Windows·Linux 데스크톱 앱 다운로드", None, "https://github.com/AppFlowy-IO/AppFlowy/releases"),
         ("lin", "Flathub", "flatpak install flathub io.appflowy.AppFlowy", None),
         ("lin", "Snap", "sudo snap install appflowy", None)],
  u=[manual("AppFlowy", "Releases에서 데스크톱 앱 다운로드 (Linux는 flatpak·snap 가능)", "https://github.com/AppFlowy-IO/AppFlowy/releases")]),
"openproject": dict(
  steps=[("unix", "비밀 키 하나 만들기", "openssl rand -hex 64", None),
         ("all", "올인원 컨테이너 실행 (위에서 만든 값을 넣기) → http://localhost:8080, 첫 로그인 admin / admin", "docker run -it -p 8080:80 -e SECRET_KEY_BASE=만든_비밀키 -e OPENPROJECT_HOST__NAME=localhost:8080 -e OPENPROJECT_HTTPS=false -e OPENPROJECT_DEFAULT__LANGUAGE=en openproject/openproject:18", None)],
  u=[manual("OpenProject", "Docker 올인원 컨테이너 실행 후 http://localhost:8080 (admin/admin)", "https://www.openproject.org/docs/installation-and-operations/installation/docker/")]),
"cal-diy": dict(
  steps=[("all", "저장소 받기", "git clone --recursive https://github.com/calcom/cal.diy.git && cd cal.diy && cp .env.example .env", None),
         ("unix", ".env 의 NEXTAUTH_SECRET 과 CALENDSO_ENCRYPTION_KEY 를 아래 값으로 바꾸기", "openssl rand -base64 32 && openssl rand -base64 24", None),
         ("all", "실행 → http://localhost:3000", "docker compose up -d", None)],
  u=[manual("Cal.diy", "clone → .env 비밀값 설정 → docker compose up -d (상세 페이지 참고)", "https://github.com/calcom/cal.diy#running-caldiy-with-docker-compose")]),
"deepinfer": dict(
  steps=[("lin", "준비물: Linux, GCC 13+, Python 3.12, CUDA 13.2+ (NVIDIA SM100 GPU) 또는 CANN 9.3 (Ascend 950)", None, None),
         ("lin", "빈 Python 3.12 환경을 만들고 활성화한 뒤 빌드 (Ascend는 nvidia 대신 ascend)", "git clone https://github.com/deepseek-ai/DeepInfer && cd DeepInfer && export DEEPINFER_ACCELERATOR=nvidia && ./build.sh", None),
         ("lin", "오프라인 추론 예제 실행 (모델은 첫 실행 때 Hugging Face에서 받음)", "python examples/offline_inference.py", None)],
  u=[manual("DeepInfer", "Linux + NVIDIA SM100/Ascend 950 서버에서 소스 빌드 (./build.sh)", "https://github.com/deepseek-ai/DeepInfer#getting-started")]),
"claude-code": dict(
  steps=[("unix", "공식 설치 스크립트 (macOS·Linux·WSL)", "curl -fsSL https://claude.ai/install.sh | bash", None),
         ("win", "PowerShell", "irm https://claude.ai/install.ps1 | iex", None),
         ("mac", "또는 Homebrew", "brew install --cask claude-code", None),
         ("win", "또는 WinGet", "winget install Anthropic.ClaudeCode", None),
         ("all", "프로젝트 폴더에서 실행", "claude", None)],
  u=[cmd("Claude Code", sh="curl -fsSL https://claude.ai/install.sh | bash", ps="irm https://claude.ai/install.ps1 | iex")]),
"claude-code-templates": dict(
  steps=[("all", "설치 없이 실행 — 대화형으로 에이전트·명령·스킬·훅·MCP를 골라 설치", "npx claude-code-templates@latest", None),
         ("all", "하나만 바로 설치하는 예", "npx claude-code-templates@latest --agent development-tools/code-reviewer", None)],
  u=[manual("Claude Code Templates", "설치 없이 실행:  npx claude-code-templates@latest  (aitmpl.com 에서 명령 확인)", "https://www.aitmpl.com")]),
"opcode": dict(
  steps=[("all", "아직 배포 파일이 없어 소스에서 빌드합니다. 준비물: Rust, Bun, Git, Claude Code", None, None),
         ("mac", "Xcode 명령줄 도구", "xcode-select --install", None),
         ("lin", "Ubuntu/Debian 빌드 의존성", "sudo apt install -y libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev patchelf build-essential curl wget file libssl-dev libxdo-dev libsoup-3.0-dev libjavascriptcoregtk-4.1-dev", None),
         ("all", "빌드 (결과물은 src-tauri/target/release 아래 dmg·exe·AppImage)", "git clone https://github.com/winfunc/opcode.git && cd opcode && bun install && bun run tauri build", None)],
  u=[manual("Opcode", "배포 파일이 없어 소스 빌드 필요: Rust·Bun 설치 → bun install → bun run tauri build", "https://github.com/winfunc/opcode#-build-from-source")]),
"ccstatusline": dict(
  steps=[("all", "설치 없이 실행 → 화면에서 꾸민 뒤 저장하면 Claude Code 상태 줄에 자동 등록", "npx -y ccstatusline@latest", None),
         ("all", "Bun이 있으면 더 빠름", "bunx -y ccstatusline@latest", None)],
  u=[manual("CC Statusline", "실행해서 설정:  npx -y ccstatusline@latest", None)]),
"claude-squad": dict(
  steps=[("mac", "Homebrew (cs 단축 이름까지)", "brew install claude-squad && ln -s \"$(brew --prefix)/bin/claude-squad\" \"$(brew --prefix)/bin/cs\"", None),
         ("unix", "설치 스크립트 (~/.local/bin/cs)", "curl -fsSL https://raw.githubusercontent.com/smtg-ai/claude-squad/main/install.sh | bash", None),
         ("win", "tmux 기반이라 Windows는 WSL 안에서 위 스크립트를 실행", None, None),
         ("all", "프로젝트 폴더에서 실행", "cs", None)],
  u=[cmd("Claude Squad", sh="curl -fsSL https://raw.githubusercontent.com/smtg-ai/claude-squad/main/install.sh | bash", note="Windows는 WSL 안에서 설치")]),
"vibe-kanban": dict(
  steps=[("all", "코딩 에이전트에 로그인돼 있는 상태에서 실행 — 설치 없이 바로 열림", "npx vibe-kanban", None)],
  u=[manual("Vibe Kanban", "실행:  npx vibe-kanban", None)]),
"skills-cli": dict(
  steps=[("all", "저장소의 스킬을 설치 (예: Vercel 스킬)", "npx skills add vercel-labs/agent-skills", None),
         ("all", "스킬 검색 · 업데이트", "npx skills find && npx skills check", None)],
  u=[manual("Skills CLI", "설치 없이 사용:  npx skills add 소유자/저장소", None)]),
"ccusage": dict(
  steps=[("all", "설치 없이 실행 — 일별 토큰·비용 표가 나옴", "npx ccusage@latest", None),
         ("all", "월별 · 세션별 · 5시간 과금 구간", "npx ccusage@latest monthly", None)],
  u=[manual("CC Usage", "실행:  npx ccusage@latest", None)]),
"serena": dict(
  steps=[("all", "uv로 설치", "uv tool install -p 3.13 serena-agent", None),
         ("all", "Claude Code에 MCP 서버로 연결", "serena setup claude-code", None)],
  u=[cmd("Serena", sh="uv tool install -p 3.13 serena-agent && serena setup claude-code", ps="uv tool install -p 3.13 serena-agent; serena setup claude-code")]),
"claude-context": dict(
  steps=[("all", "OpenAI API 키와 Zilliz Cloud(무료 가능) 주소·키를 준비", None, "https://cloud.zilliz.com"),
         ("all", "Claude Code에 MCP 서버 등록 (값 3개를 내 것으로 바꾸기)", "claude mcp add claude-context -e OPENAI_API_KEY=sk-내키 -e MILVUS_ADDRESS=Zilliz_엔드포인트 -e MILVUS_TOKEN=Zilliz_키 -- npx @zilliz/claude-context-mcp@latest", None)],
  u=[manual("Claude Context", "키 3개를 넣어  claude mcp add claude-context ... -- npx @zilliz/claude-context-mcp@latest  (상세 페이지의 명령 복사)", "https://github.com/zilliztech/claude-context")]),
"yt-dlp": dict(
  steps=[("mac", "Homebrew", "brew install yt-dlp", None), ("win", "winget", "winget install yt-dlp.yt-dlp", None),
         ("all", "pip", "python3 -m pip install -U yt-dlp", None)],
  u=[cmd("yt-dlp", sh="python3 -m pip install -U yt-dlp", ps="winget install yt-dlp.yt-dlp")]),
"whisper": dict(
  steps=[("all", "FFmpeg를 먼저 설치한 뒤 pip로 설치", "python3 -m pip install -U openai-whisper", None),
         ("all", "사용 예", "whisper 녹음.m4a --model turbo --language Korean", None)],
  u=[cmd("Whisper", sh="python3 -m pip install -U openai-whisper", ps="python -m pip install -U openai-whisper")]),
"claude-code-router": dict(
  steps=[("all", "npm으로 설치", "npm install -g @musistudio/claude-code-router@latest", None),
         ("all", "라우터를 거쳐 Claude Code 실행", "ccr code", None)],
  u=[cmd("Claude Code Router", sh="npm install -g @musistudio/claude-code-router@latest", ps="npm install -g @musistudio/claude-code-router@latest")]),
"playwright-mcp": dict(
  steps=[("all", "Claude Code에 MCP 서버 등록", "claude mcp add playwright npx @playwright/mcp@latest", None)],
  u=[cmd("Playwright MCP", sh="claude mcp add playwright npx @playwright/mcp@latest", ps="claude mcp add playwright npx @playwright/mcp@latest")]),
}

# 도구 카드의 필수 프로그램 (README 기준으로 갱신)
REQ_FIX = {
  "omniroute": [("Node.js 22.22+ 또는 24+", "npm 전역 설치 (Docker로 돌리면 불필요)", "node")],
  "ghidra": [("JDK 25 (64-bit)", "Ghidra 실행", "java")],
  "deepinfer": [("Linux · GCC 13+", "소스 빌드", None), ("Python 3.12", "빌드 환경", "python3"), ("NVIDIA SM100 GPU + CUDA 13.2+ (또는 Ascend 950)", "대규모 추론", None)],
  "opcode": [("Rust", "Tauri 앱 빌드", "cargo"), ("Bun", "프론트엔드 빌드", "bun"), ("Claude Code", "opcode가 감싸서 쓰는 CLI", "claude")],
  "cal-diy": [("Docker · Docker Compose", "셀프호스팅", "docker")],
  "postiz-app": [("Docker · Docker Compose", "셀프호스팅할 때만", "docker")],
  "openproject": [("Docker", "올인원 컨테이너", "docker")],
  "chatwoot": [("Docker · Docker Compose", "셀프호스팅", "docker")],
  "claude-squad": [("tmux · gh", "에이전트별 터미널 세션 · GitHub 연동", "tmux")],
  "craft-anything": [],
  "agency-agents": [("Git", "저장소 받기", "git")],
  "claude-code": [],
}
REC_FIX = {
  "craft-anything": [("Rust 1.97+", "CLI를 소스에서 빌드할 때만", None), ("Ghidra", "설치돼 있으면 바이너리 분석에 사용", "@ghidra")],
  "cap": [("Docker Compose", "Cap Web 셀프호스팅", None)],
}
