import say from "say";

/**
 * TTS (Text-to-Speech) 관리 클래스
 */
export class TextToSpeech {
  constructor(enabled = true, voice = "Yuna") {
    this.enabled = enabled;
    this.voice = voice; // macOS 한국어 음성: "Yuna" 또는 "Siri (Female Korean)"
    this.isSpeaking = false;
    this.queue = [];
  }

  /**
   * 텍스트를 음성으로 변환
   * @param {string} text - 읽을 텍스트
   * @param {Object} options - TTS 옵션
   */
  async speak(text, options = {}) {
    if (!this.enabled) {
      return;
    }

    if (!text || text.trim().length === 0) {
      return;
    }

    // 큐에 추가
    this.queue.push({ text, options });

    // 이미 재생 중이면 대기
    if (this.isSpeaking) {
      return;
    }

    // 큐 처리 시작
    await this.processQueue();
  }

  /**
   * 큐에 있는 텍스트를 순차적으로 처리
   */
  async processQueue() {
    while (this.queue.length > 0) {
      this.isSpeaking = true;
      const { text, options } = this.queue.shift();

      await new Promise((resolve, reject) => {
        console.log(`🔊 [TTS] 재생 중: ${text.substring(0, 50)}...`);

        say.speak(text, this.voice, options.speed || 1.0, (err) => {
          if (err) {
            console.error("[TTS] 재생 실패:", err.message);
            reject(err);
          } else {
            resolve();
          }
        });
      });
    }

    this.isSpeaking = false;
  }

  /**
   * 재생 중지
   */
  stop() {
    say.stop();
    this.queue = [];
    this.isSpeaking = false;
    console.log("🔇 [TTS] 재생 중지");
  }

  /**
   * TTS 활성화/비활성화
   * @param {boolean} enabled
   */
  setEnabled(enabled) {
    this.enabled = enabled;
    console.log(`[TTS] ${enabled ? "활성화" : "비활성화"}`);
  }

  /**
   * 음성 변경
   * @param {string} voice
   */
  setVoice(voice) {
    this.voice = voice;
    console.log(`[TTS] 음성 변경: ${voice}`);
  }

  /**
   * 사용 가능한 음성 목록 출력
   */
  static async listVoices() {
    return new Promise((resolve, reject) => {
      say.getInstalledVoices((err, voices) => {
        if (err) {
          reject(err);
        } else {
          console.log("🎤 사용 가능한 음성:");
          voices.forEach((voice) => {
            console.log(`  - ${voice}`);
          });
          resolve(voices);
        }
      });
    });
  }
}

