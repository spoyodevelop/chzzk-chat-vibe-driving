/**
 * 애플리케이션 설정
 */
export const config = {
  // 요약 주기 (밀리초) - 기본 30초
  summaryInterval: 30 * 1000,

  // Gemini API 키 (환경 변수에서 로드)
  geminiApiKey: process.env.GEMINI_API_KEY,

  // Gemini 모델
  geminiModel: "gemini-2.5-flash",

  // 요약 프롬프트
  summaryPrompt: `다음은 치지직 라이브 스트림에서 발생한 이벤트들입니다. 
이벤트들을 간결하고 읽기 쉽게 요약해주세요. 
주요 활동, 많이 언급된 주제, 후원/구독 정보 등을 포함해주세요.
100자 이상 허용하지 않습니다!
`,

  // TTS 설정
  ttsEnabled: true, // TTS 활성화 여부
  ttsVoice: "Yuna", // macOS 한국어 음성: "Yuna" 또는 "Siri (Female Korean)"
  ttsSpeed: 1.5, // 재생 속도 (0.5 ~ 2.0)
};

/**
 * 설정 값 변경 함수
 * @param {string} key - 변경할 설정 키
 * @param {any} value - 새로운 값
 */
export function updateConfig(key, value) {
  if (config.hasOwnProperty(key)) {
    config[key] = value;
    console.log(`[Config] ${key} 변경됨: ${value}`);
  } else {
    console.warn(`[Config] 알 수 없는 설정 키: ${key}`);
  }
}
