**🌐 Language / 언어 선택:** [🇺🇸 English](#-codeon-career-booth--pc-2-embedded--iot-developer-experience) | [🇰🇷 한국어](#-한국어-안내-korean-documentation)

---

# 🔌 CodeOn Career Booth — PC 2. Embedded & IoT Developer Experience

> **An interactive web-based Arduino Uno R3 & Smart Home IoT Simulator** designed for career experience booths.  
> Control virtual smart-home devices on the left dashboard and watch real-time **PWM/Analog electrical signals**, **Arduino Uno pin wiring**, **UART 9600 bps serial packets**, and **Arduino C++ firmware logs** react instantaneously on the right.
>
> **Interface Language:** This application (UI, labels, interactive 8-step tour, and booth prompts) is built in **Korean (`한국어`)**, with standard English hardware/protocol terms (`Arduino Uno R3`, `PWM`, `ADC`, `UART 9600 bps`, `Arduino C++`) displayed alongside.
>
> **Built with AI:** This simulator was designed and implemented using **Google Antigravity**, an agentic AI coding assistant.

---

## 📸 Screenshots (Running Locally)

### 1. Start Screen (`http://localhost:5172`)
Introduces the Embedded & IoT Developer role, outlines the 3 core experiences (Smart Home Control, Real-Time Circuit Reaction, Serial & Firmware Inspection), and launches the interactive tour.

![Start Screen](docs/screenshots/01-start-screen.png)

### 2. 8-Step Interactive Screen Tour
Automatically guides first-time users through every panel (Header & Reset, Smart LED, Cooling Fan, Auto Temperature Mode, Serial Viewer, Arduino Uno Circuit, and Firmware Console) with spotlight highlights.

![Screen Tour Overlay](docs/screenshots/02-screen-tour.png)

### 3. Main Simulator Dashboard (Idle State)
Split-screen layout pairing the **Software Controller** (left, 42% width) with the **Real-Time Arduino Uno R3 SVG Circuit & Firmware Console** (right, 58% width).

![Main Dashboard Idle](docs/screenshots/03-dashboard-idle.png)

### 4. Active IoT Simulation (Auto-Cooling Triggered at ≥ 28.0°C)
When **Auto Cooling** is enabled and temperature reaches **31.0°C (≥ 28.0°C)**, the virtual MCU automatically triggers **Fan = HIGH (PWM 255/255 on D9)** and **Red Alert LED = ON (PWM 255/255 on D11)**, updates **ADC 697/1023 on A0**, flashes TX/RX indicators, and logs every packet and `analogRead`/`analogWrite` call.

![Active IoT Simulation](docs/screenshots/04-dashboard-active.png)

---

## ✨ Key Features

| Area | Feature | Details |
| :--- | :--- | :--- |
| **Smart LED Control** | `PIN 11 (PWM)` | Toggle ON/OFF, choose color (**Warm White**, **Cool Blue**, **Red Alert**), and adjust brightness (`0–100%` → `0–255` PWM). |
| **Smart Cooling Fan** | `PIN 9 (PWM)` | 4-level DC motor speed control: **OFF (0, PWM 0)**, **LOW (1, PWM 90)**, **MID (2, PWM 180)**, **HIGH (3, PWM 255)** with live blade rotation speed. |
| **Auto Temperature Mode** | `PIN A0 (Analog)` | Adjust ambient temperature (`18.0°C – 35.0°C`, converted to 10-bit ADC `0–1023`). At **≥ 28.0°C** with Auto Cooling ON, MCU automatically activates Red Alert LED + HIGH Fan. |
| **Arduino Uno R3 Circuit** | Real-Time SVG | Visualizes `D11`, `D9`, `A0`, `5V`, and `GND` wiring with animated signal flow speed proportional to PWM/ADC values and onboard `TX`/`RX` LED blinks. |
| **Serial Packet Viewer** | `UART 9600 bps` | Displays timestamped `TX` / `RX` packets (e.g., `PIN11_PWM:255`, `PIN9_PWM:255`, `PIN_A0_READ:31.0C`, `AUTO_COOLING:ON`). |
| **Firmware Log Console** | `Arduino C++` | Shows simulated MCU code execution (`Serial.begin(9600)`, `pinMode(...)`, `analogWrite(...)`, `analogRead(A0)`). |
| **Guided Experience** | Tour & Reset | Includes an 8-step interactive **Screen Tour** (`화면 설명`) and one-click **Reset** (`처음으로`) for booth rotation. |

---

## 🔌 Virtual Hardware Pin Mapping

| Arduino Uno Pin | Mode | Connected Component | Signal / Range |
| :--- | :--- | :--- | :--- |
| **D11 (~PWM)** | `OUTPUT` | RGB Smart LED Module (`+`) | `analogWrite(11, 0..255)` |
| **D9 (~PWM)** | `OUTPUT` | DC Cooling Fan Motor (`+`) | `analogWrite(9, 0 / 90 / 180 / 255)` |
| **A0 (Analog In)** | `INPUT` | Temperature Sensor (`DATA`) | `analogRead(A0)` (`18.0°C–35.0°C`, ADC `0–1023`) |
| **5V / GND** | `POWER` | LED, Fan, Temperature Sensor | Common power & ground rails |

---

## 💻 Verified Local Environment & Tech Stack

All commands, builds, and screenshots in this repository were verified on the following environment:

### System & Runtime Versions
| Component | Version |
| :--- | :--- |
| **OS** | Microsoft Windows 11 Pro (`10.0.26200`, 64-bit) |
| **Node.js** | `v24.15.0` |
| **npm** | `11.12.1` |
| **Git** | `2.56.1.windows.2` |

### Project Dependencies (`package.json`)
| Package | Version | Role |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.3.1` | UI framework |
| `vite` | `^8.4.3` | Dev server (port `5172`) & bundler |
| `typescript` | `~7.0.2` | Static type checking |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Utility-first styling |
| `lucide-react` | `^1.92.0` | Vector icons |
| `@vitejs/plugin-react` | `^6.3.1` | React Fast Refresh / Oxc transform |
| `oxlint` | `^1.97.0` | Fast linter |

---

## 🚀 Quick Start (Local Setup)

### 1. Clone & Install
```bash
git clone https://github.com/downloades/career-02-iot.git
cd career-02-iot
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Then open **[http://localhost:5172](http://localhost:5172)** in your browser.

> **Windows Booth One-Click Launcher:**  
> Double-click [`start-iot-booth.bat`](start-iot-booth.bat) to automatically install dependencies (on first run), start the Vite server on port `5172`, and open the browser.

### 3. Build & Lint
```bash
npm run build   # Type-check (tsc -b) and build production bundle to dist/
npm run lint    # Run oxlint checks
npm run preview # Preview production build locally
```

---

## 📁 Project Structure

```text
career-02-iot/
├── docs/
│   └── screenshots/                # Captured local execution screenshots
│       ├── 01-start-screen.png
│       ├── 02-screen-tour.png
│       ├── 03-dashboard-idle.png
│       └── 04-dashboard-active.png
├── public/                         # Static public assets
├── src/
│   ├── components/
│   │   ├── ArduinoCircuitView.tsx  # Arduino Uno R3 SVG wiring & Firmware log console
│   │   ├── HeaderBanner.tsx        # Top bar, mode badge, Tour & Reset buttons
│   │   ├── ScreenTourOverlay.tsx   # 8-step interactive spotlight guide
│   │   ├── SmartHomeController.tsx # LED, Fan, Auto-Cooling controls & UART viewer
│   │   └── StartScreen.tsx         # Welcome screen & experience overview
│   ├── types/
│   │   └── iot.ts                  # Shared IoT types, LED colors, Fan PWM levels
│   ├── App.tsx                     # Main simulator state, MCU feedback & UART/Firmware logs
│   ├── index.css                   # Tailwind CSS entry & custom animations
│   └── main.tsx                    # React root mount
├── index.html                      # HTML entry point
├── package.json                    # Scripts & dependency manifest
├── start-iot-booth.bat             # Windows one-click booth launcher
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite configuration (server.port: 5172)
```

---

# 🇰🇷 한국어 안내 (Korean Documentation)

[🇺🇸 English Documentation으로 이동](#-codeon-career-booth--pc-2-embedded--iot-developer-experience)

# 🔌 코드온 진로 체험관 — PC 2. 임베디드 & IoT 개발자 체험

> **진로 체험 부스용 인터랙티브 아두이노 우노(Arduino Uno R3) & 스마트홈 IoT 웹 시뮬레이터**입니다.  
> 왼쪽 웹 스마트홈 제어 대시보드에서 장치를 조작하면, 오른쪽 **아두이노 우노 실시간 배선도**, **PWM/아날로그 전기 신호 흐름**, **UART 9600 bps 시리얼 패킷**, **Arduino C++ 펌웨어 실행 로그**가 즉시 반응하여 소프트웨어와 하드웨어의 연결 원리를 한눈에 이해할 수 있습니다.
>
> **시스템 제공 언어:** 이 시스템의 모든 화면 UI, 버튼, 8단계 화살표 화면 설명, 체험 안내 문구는 **한국어**로 제작되었으며, 주요 하드웨어/프로토콜 용어(`Arduino Uno R3`, `PWM`, `ADC`, `UART 9600 bps`, `Arduino C++`)가 함께 표기됩니다.
>
> **AI 제작 안내:** 이 시스템은 Google의 AI 코딩 에이전트 **Antigravity**를 활용하여 설계 및 구현되었습니다.

---

## 📸 로컬 실행 화면 스크린샷 (`http://localhost:5172`)

### 1. 시작 화면 (Start Screen)
임베디드 & IoT 개발자 직무를 소개하고, 핵심 체험 3단계(1. 스마트홈 제어, 2. 실시간 회로 반응, 3. 통신 & 코드 확인)를 안내한 뒤 체험을 시작합니다.

![시작 화면](docs/screenshots/01-start-screen.png)

### 2. 8단계 화살표 화면 설명 (Interactive Screen Tour)
체험을 시작하면 8단계 가이드 오버레이가 자동으로 실행되어, 상단 안내 바·스마트 조명·쿨링 팬·자동 온도 제어·시리얼 뷰어·아두이노 회로도·펌웨어 콘솔의 역할을 하나씩 짚어 줍니다.

![화면 설명 오버레이](docs/screenshots/02-screen-tour.png)

### 3. 메인 시뮬레이터 대시보드 (기본 대기 상태)
왼쪽 **웹 스마트홈 제어 대시보드(42%)**와 오른쪽 **실시간 아두이노 우노 핀 배선도 & 펌웨어 콘솔(58%)**이 2단으로 구성되어 있습니다.

![메인 대시보드 대기 상태](docs/screenshots/03-dashboard-idle.png)

### 4. 실제 IoT 시뮬레이션 동작 화면 (28.0°C 이상 자동 냉방 발동)
**자동 냉방 모드(Auto Cooling)**가 켜진 상태에서 온도를 **31.0°C (≥ 28.0°C)**로 올리면, 가상 MCU가 이를 감지해 **DC 쿨링 팬 강풍(3, D9 PWM 255/255)**과 **레드 경고등(D11 PWM 255/255)**을 자동 가동합니다. 동시에 `A0` 핀 ADC 값(`697 / 1023`), 보드 `TX`/`RX` LED 깜빡임, 시리얼 패킷 및 `analogRead`/`analogWrite` 펌웨어 로그가 실시간으로 갱신됩니다.

![IoT 시뮬레이션 동작 화면](docs/screenshots/04-dashboard-active.png)

---

## ✨ 주요 기능 상세

| 영역 | 기능 | 상세 설명 |
| :--- | :--- | :--- |
| **스마트 조명 제어** | `PIN 11 (PWM)` | 전원 ON/OFF, 색상 3종(**웜화이트**, **쿨블루**, **레드 경고등**), 밝기 슬라이더(`0~100%` → `0~255` PWM 출력) 제어 |
| **스마트 쿨링 팬** | `PIN 9 (PWM)` | 4단계 속도 제어: **정지(0, PWM 0)**, **약풍(1, PWM 90)**, **중풍(2, PWM 180)**, **강풍(3, PWM 255)** — 속도에 따라 팬 날개 회전 및 전류 흐름 애니메이션 속도 변화 |
| **자동 온도 제어 모드** | `PIN A0 (Analog)` | 온도 슬라이더(`18.0°C ~ 35.0°C`, 10비트 ADC `0~1023` 변환). 자동 냉방 ON 상태에서 **28.0°C 이상** 감지 시 MCU가 자동으로 강풍(3) + 레드 경고등(100%)을 가동 |
| **아두이노 우노 R3 회로도** | 실시간 SVG 배선도 | `D11`, `D9`, `A0`, `5V`, `GND` 실물 핀 배치와 연결선을 시각화하며, 보드 내장 `TX`/`RX` LED가 통신 시점마다 깜빡임 |
| **실시간 시리얼 통신 뷰어** | `UART 9600 bps` | 웹 → MCU(`TX`), MCU → 웹(`RX`) 패킷(`PIN11_PWM:255`, `PIN9_PWM:255`, `PIN_A0_READ:31.0C`, `AUTO_COOLING:ON`)을 타임스탬프와 함께 실시간 출력 |
| **펌웨어 실행 로그 콘솔** | `Arduino C++` | 실제 아두이노 스케치 코드(`Serial.begin(9600)`, `pinMode(...)`, `analogWrite(...)`, `analogRead(A0)`) 실행 내역을 실시간 기록 |
| **부스 운영 편의 기능** | 화면 설명 & 초기화 | 우측 상단 **화면 설명** 버튼으로 8단계 투어 재실행 가능, **처음으로 (Reset)** 버튼으로 다음 체험자를 위해 즉시 초기화 |

---

## 🔌 가상 하드웨어 핀 매핑 (Arduino Uno R3)

| 아두이노 핀 | 핀 모드 | 연결 부품 | 신호 및 동작 범위 |
| :--- | :--- | :--- | :--- |
| **D11 (~PWM)** | `OUTPUT` | RGB 스마트 LED 모듈 (`+`) | `analogWrite(11, 0~255)` |
| **D9 (~PWM)** | `OUTPUT` | DC 쿨링 팬 모터 (`+`) | `analogWrite(9, 0 / 90 / 180 / 255)` |
| **A0 (Analog In)** | `INPUT` | 온도 센서 모듈 (`DATA`) | `analogRead(A0)` (`18.0°C~35.0°C`, ADC `0~1023`) |
| **5V / GND** | `POWER` | LED, 쿨링 팬, 온도 센서 | 전원(5V) 및 접지(GND) 공통 연결 |

---

## 💻 개발 및 실행 환경 버전 정보

이 프로젝트의 로컬 실행, 빌드, 스크린샷 캡처는 아래 환경에서 검증되었습니다.

### 내 컴퓨터 시스템 & 런타임 버전
| 항목 | 확인된 버전 |
| :--- | :--- |
| **운영체제 (OS)** | Microsoft Windows 11 Pro (`10.0.26200`, 64비트) |
| **Node.js** | `v24.15.0` |
| **npm** | `11.12.1` |
| **Git** | `2.56.1.windows.2` |

### 프로젝트 주요 패키지 버전 (`package.json`)
| 패키지 | 버전 | 용도 |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.3.1` | UI 프레임워크 |
| `vite` | `^8.4.3` | 로컬 개발 서버 (`5172` 포트) 및 번들러 |
| `typescript` | `~7.0.2` | 정적 타입 검사 |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | 유틸리티 CSS 스타일링 |
| `lucide-react` | `^1.92.0` | UI 아이콘 |
| `@vitejs/plugin-react` | `^6.3.1` | React Fast Refresh / Oxc 변환 |
| `oxlint` | `^1.97.0` | 고속 린터 |

---

## 🚀 로컬 실행 방법

### 1. 저장소 클론 및 패키지 설치
```bash
git clone https://github.com/downloades/career-02-iot.git
cd career-02-iot
npm install
```

### 2. 개발 서버 실행
```bash
npm run dev
```
실행 후 브라우저에서 **[http://localhost:5172](http://localhost:5172)** 로 접속합니다.

> **Windows 부스 원클릭 실행:**  
> [`start-iot-booth.bat`](start-iot-booth.bat) 파일을 더블 클릭하면 최초 실행 시 `npm install`을 자동 수행한 뒤 `5172` 포트로 서버를 띄우고 브라우저까지 자동으로 열어 줍니다.

### 3. 빌드 및 린트 검사
```bash
npm run build   # TypeScript 검사(tsc -b) 후 dist/ 폴더에 프로덕션 빌드 생성
npm run lint    # oxlint 코드 검사 실행
npm run preview # 빌드된 결과물 로컬 미리보기
```

---

## 📁 폴더 및 파일 구조

```text
career-02-iot/
├── docs/
│   └── screenshots/                # 로컬 실행 스크린샷 이미지
│       ├── 01-start-screen.png     # 시작 화면
│       ├── 02-screen-tour.png      # 8단계 화면 설명 오버레이
│       ├── 03-dashboard-idle.png   # 메인 대시보드 (대기 상태)
│       └── 04-dashboard-active.png # 자동 냉방 동작 상태 (31.0°C)
├── public/                         # 정적 리소스
├── src/
│   ├── components/
│   │   ├── ArduinoCircuitView.tsx  # 아두이노 우노 SVG 회로도 & 펌웨어 로그 콘솔
│   │   ├── HeaderBanner.tsx        # 상단 배너, 시뮬레이터 배지, 화면 설명/초기화 버튼
│   │   ├── ScreenTourOverlay.tsx   # 8단계 스포트라이트 튜토리얼 오버레이
│   │   ├── SmartHomeController.tsx # LED·팬·자동냉방 제어 및 UART 시리얼 뷰어
│   │   └── StartScreen.tsx         # 체험 시작 안내 화면
│   ├── types/
│   │   └── iot.ts                  # IoT 타입, LED 색상 옵션, 팬 PWM 단계 정의
│   ├── App.tsx                     # 시뮬레이터 상태 관리, 자동 냉방 로직, 로그 생성
│   ├── index.css                   # Tailwind CSS 및 커스텀 애니메이션
│   └── main.tsx                    # React 엔트리 포인트
├── index.html                      # HTML 엔트리
├── package.json                    # 실행 스크립트 및 의존성 목록
├── start-iot-booth.bat             # Windows 부스용 원클릭 실행 배치 파일
├── tsconfig.json                   # TypeScript 설정
└── vite.config.ts                  # Vite 설정 (포트: 5172)
```
