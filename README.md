# 치지직 채팅 요약 서비스

치지직 라이브 스트림의 채팅, 후원, 구독 등의 이벤트를 수집하고 Gemini AI로 요약해주는 서비스입니다.

## 주요 기능

- ✅ 실시간 치지직 채팅 모니터링
- 📊 일정 주기마다 이벤트 자동 요약 (기본 1분, 조절 가능)
- 🤖 Gemini AI를 활용한 스마트 요약
- 🔊 TTS(음성 합성)로 요약 내용 자동 읽기
- 📦 모듈화된 구조로 유지보수 용이

## 설치 방법

1. 의존성 설치:

```bash
npm install
```

2. 환경 변수 설정:

```bash
cp .env.example .env
```

`.env` 파일을 열어 다음 정보를 입력하세요:

- `GEMINI_API_KEY`: [Google AI Studio](https://aistudio.google.com/app/apikey)에서 발급받은 API 키
- `NID_AUT`, `NID_SES`: 치지직 로그인 쿠키 (선택사항)

## 사용 방법

```bash
npm start
```

## 설정 변경

### 요약 주기 변경

`main.js` 파일의 상단에서 요약 주기를 변경할 수 있습니다:

```javascript
// 30초마다 요약
updateConfig("summaryInterval", 30 * 1000);

// 2분마다 요약
updateConfig("summaryInterval", 2 * 60 * 1000);
```

### TTS(음성 합성) 설정

요약된 내용을 음성으로 읽어줍니다. `config.js`에서 설정을 변경할 수 있습니다:

```javascript
// TTS 끄기
ttsEnabled: false

// 음성 변경 (macOS 한국어 음성)
ttsVoice: "Yuna"  // 또는 "Siri (Female Korean)"

// 재생 속도 조절 (0.5 ~ 2.0)
ttsSpeed: 1.2  // 1.2배속으로 재생
```

사용 가능한 음성 목록을 확인하려면 터미널에서 다음 명령어를 실행하세요:

```bash
say -v ?
```

### 실시간 콘솔 출력 끄기

이벤트가 발생할 때마다 콘솔에 출력되는 메시지를 끄려면, `main.js`의 각 이벤트 핸들러에서 `console.log` 부분을 주석 처리하세요.

## 프로젝트 구조

```
chzzkcarservice/
├── main.js              # 메인 실행 파일
├── config.js            # 설정 관리 모듈
├── eventCollector.js    # 이벤트 수집 모듈
├── summarizer.js        # Gemini AI 요약 모듈
├── tts.js               # TTS(음성 합성) 모듈
├── package.json         # 프로젝트 설정
├── .env                 # 환경 변수 (생성 필요)
└── .env.example         # 환경 변수 예제
```

## 모듈 설명

### config.js

애플리케이션의 설정을 관리합니다. 요약 주기, Gemini 모델, 프롬프트 등을 설정할 수 있습니다.

### eventCollector.js

채팅, 후원, 구독 등의 이벤트를 큐에 수집합니다. 일정 주기마다 수집된 이벤트를 반환하고 초기화합니다.

### summarizer.js

Gemini API를 사용하여 수집된 이벤트를 요약합니다. 통계 정보를 생성하고 읽기 쉬운 형식으로 출력합니다.

### tts.js

텍스트를 음성으로 변환합니다. macOS의 시스템 TTS 엔진을 사용하며, 큐를 관리하여 순차적으로 재생합니다.

## 종료 방법

`Ctrl + C`를 누르면 남은 이벤트를 마지막으로 요약한 후 정상 종료됩니다.

## 라이선스

ISC

## 문의

문제가 있거나 개선 사항이 있다면 이슈를 등록해주세요.
