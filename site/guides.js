/* 필수·추천 프로그램별 "깔려 있는지 확인 → 없으면 설치" 안내.
   chk: 확인 명령(터미널), mac/win/lin/all: 설치 명령, txt: 명령 대신 설명, url: 공식 안내 */
window.GUIDES = {
  node: { t: 'Node.js', chk: 'node -v', mac: 'brew install node', win: 'winget install OpenJS.NodeJS.LTS', lin: 'curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs', url: 'https://nodejs.org', tip: '버전 숫자가 요구 버전보다 낮으면 위 명령으로 최신 LTS로 올리세요. npm·npx는 함께 설치됩니다.' },
  python: { t: 'Python', chk: 'python3 --version   (Windows: python --version)', mac: 'brew install python', win: 'winget install Python.Python.3.12', lin: 'sudo apt install -y python3 python3-pip python3-venv', url: 'https://www.python.org/downloads/', tip: 'Windows 설치 화면에서 “Add python.exe to PATH”를 꼭 체크하세요.' },
  ffmpeg: { t: 'FFmpeg', chk: 'ffmpeg -version', mac: 'brew install ffmpeg', win: 'winget install Gyan.FFmpeg', lin: 'sudo apt install -y ffmpeg', url: 'https://ffmpeg.org/download.html', tip: '설치 후 터미널을 새로 열어야 명령이 잡힙니다.' },
  git: { t: 'Git', chk: 'git --version', mac: 'xcode-select --install', win: 'winget install Git.Git', lin: 'sudo apt install -y git', url: 'https://git-scm.com/downloads' },
  claude: { t: 'Claude Code', chk: 'claude --version', mac: 'curl -fsSL https://claude.ai/install.sh | bash', lin: 'curl -fsSL https://claude.ai/install.sh | bash', win: 'irm https://claude.ai/install.ps1 | iex', url: 'https://code.claude.com/docs/en/setup', tip: 'Windows 명령은 PowerShell에서 실행합니다. 설치 후 claude doctor 로 상태를 점검할 수 있어요.' },
  uv: { t: 'uv (파이썬 도구 관리자)', chk: 'uv --version', mac: 'curl -LsSf https://astral.sh/uv/install.sh | sh', lin: 'curl -LsSf https://astral.sh/uv/install.sh | sh', win: 'winget install astral-sh.uv', url: 'https://docs.astral.sh/uv/' },
  bunuv: { t: 'Bun · uv', chk: 'bun --version && uv --version', txt: '대부분 플러그인이 처음 실행될 때 자동으로 설치합니다. 직접 깔려면:', mac: 'curl -fsSL https://bun.sh/install | bash', lin: 'curl -fsSL https://bun.sh/install | bash', win: 'powershell -c "irm bun.sh/install.ps1 | iex"', url: 'https://bun.sh' },
  docker: { t: 'Docker', chk: 'docker --version && docker compose version', mac: 'brew install --cask docker', win: 'winget install Docker.DockerDesktop', lin: 'curl -fsSL https://get.docker.com | sh', url: 'https://docs.docker.com/get-docker/', tip: 'Docker Desktop을 한 번 실행해 둬야 docker 명령이 동작합니다. Compose는 함께 들어 있어요.' },
  libreoffice: { t: 'LibreOffice', chk: 'soffice --version', mac: 'brew install --cask libreoffice', win: 'winget install TheDocumentFoundation.LibreOffice', lin: 'sudo apt install -y libreoffice', url: 'https://www.libreoffice.org/download/' },
  poppler: { t: 'Poppler', chk: 'pdftoppm -v', mac: 'brew install poppler', lin: 'sudo apt install -y poppler-utils', win: '§ github.com/oschwartz10612/poppler-windows 릴리스를 받아 bin 폴더를 PATH에 추가', url: 'https://poppler.freedesktop.org' },
  pandoc: { t: 'Pandoc', chk: 'pandoc --version', mac: 'brew install pandoc', win: 'winget install JohnMacFarlane.Pandoc', lin: 'sudo apt install -y pandoc', url: 'https://pandoc.org/installing.html' },
  chrome: { t: 'Chrome / Edge', chk: '§ 브라우저 주소창에 chrome://version (Edge는 edge://version) 을 열어 보세요', mac: 'brew install --cask google-chrome', win: 'winget install Google.Chrome', lin: '§ google.com/chrome 에서 .deb 를 받아 sudo apt install ./google-chrome-stable_current_amd64.deb', url: 'https://www.google.com/chrome/', tip: 'Windows에는 Edge가 기본으로 깔려 있어서 Edge로 충분한 스킬도 많습니다.' },
  playwright: { t: 'Playwright + Chromium', chk: 'npx playwright --version', all: 'npm install -D playwright && npx playwright install chromium', url: 'https://playwright.dev/docs/intro', tip: 'Node.js가 먼저 필요합니다. 스킬 폴더(또는 작업 프로젝트)에서 실행하세요.' },
  puppeteer: { t: 'puppeteer-core', chk: 'npm ls -g puppeteer-core', all: 'npm i -g puppeteer-core', url: 'https://pptr.dev', tip: 'Chrome이 함께 있어야 렌더 검사가 돌아갑니다.' },
  rust: { t: 'Rust (cargo)', chk: 'cargo --version', mac: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh", lin: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh", win: 'winget install Rustlang.Rustup', url: 'https://rustup.rs', tip: '이미 있는데 버전이 낮으면 rustup update' },
  java: { t: 'JDK 21', chk: 'java -version', mac: 'brew install --cask temurin@21', win: 'winget install EclipseAdoptium.Temurin.21.JDK', lin: 'sudo apt install -y openjdk-21-jdk', url: 'https://adoptium.net' },
  matlab: { t: 'MATLAB · Simulink · Blockset', chk: '§ MATLAB 명령 창에서  ver  을 입력하면 설치된 버전과 툴박스(Simulink, Motor Control Blockset 등) 목록이 나옵니다', txt: '상용 소프트웨어라 연구실·회사 라이선스로 설치합니다. 빠진 툴박스는 MATLAB 홈 탭 → 애드온 → 애드온 탐색기에서 추가하세요.', url: 'https://www.mathworks.com/downloads/' },
  matlabmcp: { t: 'MATLAB MCP 서버 (MATLAB Agentic Toolkit)', chk: 'claude mcp list', txt: 'MATLAB Agentic Toolkit 설치 프로그램이 MCP 서버와 Claude Code 연결을 함께 설정합니다. 목록에 matlab 항목이 보이면 연결된 상태예요.', url: 'https://github.com/matlab/matlab-agentic-toolkit' },
  headroom: { t: 'headroom-ai', chk: 'headroom --help', all: 'uv tool install --python 3.13 "headroom-ai[all]"', url: 'https://github.com/headroomlabs-ai/headroom', tip: 'uv가 없으면 pip install "headroom-ai[all]" 도 됩니다.' },
  earshot: { t: 'earshot', chk: 'earshot --help', all: 'pip install "earshot @ git+https://github.com/Leonxlnx/earshot"', url: 'https://github.com/Leonxlnx/earshot' },
  agentreach: { t: 'agent-reach CLI', chk: 'agent-reach --help', txt: 'README의 설치 안내 문서를 에이전트에게 주면 CLI와 하위 도구를 함께 설치합니다.', url: 'https://github.com/transiglobal/agent-reach' },
  postiz: { t: 'postiz CLI', chk: 'postiz --help', all: 'npm install -g postiz', url: 'https://github.com/gitroomhq/postiz-agent', tip: 'Postiz → Settings → Developers → Public API 에서 키를 받아 POSTIZ_API_KEY 로 설정하세요.' },
  x100: { t: '100x CLI', chk: '100x --version', txt: 'GitHub Releases에서 운영체제에 맞는 파일을 받아 설치한 뒤  100x install  을 실행하세요.', url: 'https://github.com/DeadInternetStudios/100x-engineer-skill/releases' },
  graphify: { t: 'graphify CLI', chk: 'uv tool list', all: 'uv tool install graphifyy', url: 'https://github.com/Graphify-Labs/graphify', tip: 'pipx를 쓰면 pipx install graphifyy' },
  specify: { t: 'specify CLI', chk: 'specify --help', all: 'uv tool install specify-cli', url: 'https://github.com/github/spec-kit' },
  babysitter: { t: 'babysitter CLI', chk: 'npm ls -g @a5c-ai/babysitter', all: 'npm install -g @a5c-ai/babysitter', url: 'https://github.com/a5c-ai/babysitter' },
  ytdlp: { t: 'yt-dlp', chk: 'yt-dlp --version', mac: 'brew install yt-dlp', win: 'winget install yt-dlp.yt-dlp', lin: 'python3 -m pip install -U yt-dlp', url: 'https://github.com/yt-dlp/yt-dlp', tip: 'FFmpeg가 있어야 고화질 영상·음성을 합칠 수 있습니다.' },
  whisper: { t: 'Whisper', chk: 'whisper --help', all: 'python3 -m pip install -U openai-whisper', url: 'https://github.com/openai/whisper', tip: 'FFmpeg가 먼저 깔려 있어야 합니다.' },
  stitch: { t: 'Stitch MCP 서버', chk: 'claude mcp list', all: 'claude mcp add --transport http stitch https://stitch.googleapis.com/mcp --header "X-Goog-Api-Key: 내_API_키" --scope user', url: 'https://stitch.withgoogle.com', tip: 'API 키는 Stitch 설정에서 발급받고, 키를 git에 커밋하지 마세요.' },
  vercel: { t: 'Vercel', chk: 'vercel --version', all: 'npm i -g vercel && vercel login', url: 'https://vercel.com/signup', tip: '무료 Hobby 계정으로 충분합니다.' },
  wrangler: { t: 'Wrangler (Cloudflare CLI)', chk: 'npx wrangler --version', all: 'npm i -g wrangler && wrangler login', url: 'https://developers.cloudflare.com/workers/wrangler/' },
  obsidian: { t: 'Obsidian', chk: '§ 앱이 실행되면 설치된 것입니다', mac: 'brew install --cask obsidian', win: 'winget install Obsidian.Obsidian', lin: '§ obsidian.md 에서 AppImage 또는 .deb 를 받으세요', url: 'https://obsidian.md/download' },
  pylibs: { t: '파이썬 수치 패키지', chk: 'python3 -c "import numpy, scipy, sympy, matplotlib, pint, fluids, thermo, CoolProp, pyvista, networkx; print(\'OK\')"', all: 'python3 -m pip install numpy scipy sympy matplotlib pint fluids thermo CoolProp pyvista networkx', tip: '프로젝트마다 가상환경(python3 -m venv .venv)을 만들어 설치하는 것을 권장합니다.' },
  gpu: { t: 'NVIDIA GPU', chk: 'nvidia-smi', txt: 'GPU 이름과 드라이버 버전이 나오면 사용 가능한 상태입니다. 나오지 않으면 NVIDIA 드라이버를 설치하세요.', url: 'https://www.nvidia.com/drivers' },
  ros: { t: 'ROS 2', chk: 'ros2 --help', txt: 'Ubuntu에 공식 바이너리로 설치하는 것이 가장 쉽습니다.', url: 'https://docs.ros.org/en/rolling/Installation.html' },
  rt: { t: 'PREEMPT_RT 리눅스', chk: 'uname -v', txt: '출력에 PREEMPT_RT 가 보이면 실시간 커널입니다. Ubuntu Pro의 real-time 커널을 켜거나 패치된 커널을 빌드합니다.', url: 'https://ubuntu.com/real-time' },
  stm32: { t: 'STM32 툴체인', chk: '§ STM32CubeIDE 가 실행되면 설치된 것입니다', txt: 'ST 공식 STM32CubeIDE(무료)에 컴파일러·디버거가 함께 들어 있습니다.', url: 'https://www.st.com/en/development-tools/stm32cubeide.html' },
  license: { t: '상용 해석 소프트웨어', chk: '§ 프로그램이 실행되고 라이선스 오류가 없으면 준비된 것입니다', txt: 'JMAG, Ansys Motor-CAD·Maxwell·Workbench, COMSOL, SolidWorks, REFPROP 등은 연구실·회사 라이선스로 설치합니다. 스킬은 이 도구들의 사용법과 스크립트를 안내하고, 프로그램 자체를 깔아 주지는 않습니다. Maxwell을 파이썬으로 다루려면 pip install pyaedt.' },
  acct: { t: '계정 · API 키', chk: '§ 키를 환경변수로 넣었다면  echo $변수이름  (Windows: echo %변수이름%)', txt: '서비스 사이트에서 가입하고 키를 발급받은 뒤, 스킬 README가 말하는 이름의 환경변수로 넣습니다.', mac: 'echo \'export 변수이름="키"\' >> ~/.zshrc && source ~/.zshrc', lin: 'echo \'export 변수이름="키"\' >> ~/.bashrc && source ~/.bashrc', win: 'setx 변수이름 "키"', tip: '키는 비밀번호와 같으니 공개 저장소에 올리지 마세요. MCP 커넥터는 claude.ai 설정 → 커넥터에서 추가합니다.' },
  browser: { t: '로그인된 브라우저', chk: '§ 스킬이 사용할 사이트에 평소 브라우저로 로그인돼 있는지 확인하세요', txt: '에이전트가 내 브라우저를 조작하는 방식이라 계정 로그인 상태가 필요합니다.' },
};
window.guideKey = function (n, cmd) {
  const C = { node: 'node', python3: 'python', ffmpeg: 'ffmpeg', git: 'git', claude: 'claude', uv: 'uv', docker: 'docker', soffice: 'libreoffice', cargo: 'cargo', java: 'java', matlab: 'matlab', headroom: 'headroom', earshot: 'earshot', 'agent-reach': 'agentreach', postiz: 'postiz', '100x': 'x100' };
  if (cmd && C[cmd]) return C[cmd] === 'cargo' ? 'rust' : C[cmd];
  const R = [[/MATLAB MCP|Agentic Toolkit\)/, 'matlabmcp'], [/Stitch/, 'stitch'], [/MATLAB|Simulink|Blockset/, 'matlab'], [/Chrome|Edge/, 'chrome'], [/puppeteer/, 'puppeteer'], [/Playwright/, 'playwright'],
    [/Poppler/, 'poppler'], [/Pandoc/, 'pandoc'], [/Bun/, 'bunuv'], [/FFmpeg/, 'ffmpeg'], [/yt-dlp/, 'ytdlp'], [/^Whisper/, 'whisper'], [/Vercel/, 'vercel'], [/Wrangler/, 'wrangler'], [/Docker/, 'docker'],
    [/Obsidian/, 'obsidian'], [/numpy/, 'pylibs'], [/NVIDIA/, 'gpu'], [/Rust/, 'rust'], [/JDK/, 'java'], [/LibreOffice/, 'libreoffice'], [/ROS 2/, 'ros'], [/PREEMPT/, 'rt'], [/STM32/, 'stm32'],
    [/JMAG|Motor-CAD|Maxwell|ANSYS|COMSOL|SolidWorks|REFPROP/i, 'license'], [/Node\.js/, 'node'], [/Python/, 'python'], [/브라우저/, 'browser'], [/API 키|계정|토큰|커넥터|MCP/, 'acct']];
  for (const [re, k] of R) if (re.test(n)) return k;
  return null;
};
