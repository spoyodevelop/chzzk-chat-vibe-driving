import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "./config.js";
import { EventCollector } from "./eventCollector.js";

/**
 * Gemini API를 사용한 이벤트 요약 클래스
 */
export class EventSummarizer {
  constructor() {
    if (!config.geminiApiKey) {
      throw new Error(
        "GEMINI_API_KEY가 설정되지 않았습니다. .env 파일을 확인해주세요."
      );
    }

    this.genAI = new GoogleGenerativeAI(config.geminiApiKey);
    this.model = this.genAI.getGenerativeModel({
      model: config.geminiModel,
    });
  }

  /**
   * 이벤트 데이터를 Gemini API로 요약
   * @param {Object} eventData - EventCollector.flush()에서 반환된 데이터
   * @returns {Promise<string>} 요약 결과
   */
  async summarize(eventData) {
    try {
      const { events, count, period } = eventData;

      if (count === 0) {
        return "수집된 이벤트가 없습니다.";
      }

      // 이벤트를 텍스트로 변환
      const eventsText = EventCollector.formatEvents(events);

      // 통계 정보 생성
      const stats = this.generateStats(events);

      // Gemini API에 전달할 전체 텍스트
      const fullText = `
${config.summaryPrompt}

기간: ${period.start.toLocaleString("ko-KR")} ~ ${period.end.toLocaleString(
        "ko-KR"
      )}
총 이벤트 수: ${count}

통계:
- 채팅: ${stats.chatCount}개
- 후원: ${stats.donationCount}건 (총 ${stats.totalDonation.toLocaleString()}원)
- 구독: ${stats.subscriptionCount}건
- 시스템 메시지: ${stats.systemCount}개

이벤트 내역:
${eventsText}
`;

      // Gemini API 호출
      const result = await this.model.generateContent(fullText);
      const response = await result.response;
      const summary = response.text();

      return summary;
    } catch (error) {
      console.error("[Summarizer] 요약 생성 중 오류 발생:", error);
      throw error;
    }
  }

  /**
   * 이벤트 통계 생성
   * @param {Array} events - 이벤트 배열
   * @returns {Object} 통계 객체
   */
  generateStats(events) {
    const stats = {
      chatCount: 0,
      donationCount: 0,
      totalDonation: 0,
      subscriptionCount: 0,
      systemCount: 0,
    };

    events.forEach((event) => {
      switch (event.type) {
        case "chat":
          stats.chatCount++;
          break;
        case "donation":
          stats.donationCount++;
          stats.totalDonation += event.amount;
          break;
        case "subscription":
          stats.subscriptionCount++;
          break;
        case "system":
          stats.systemCount++;
          break;
      }
    });

    return stats;
  }

  /**
   * 요약 결과를 보기 좋게 출력
   * @param {string} summary - 요약 텍스트
   * @param {Object} eventData - 이벤트 데이터
   */
  static printSummary(summary, eventData) {
    const { count, period } = eventData;

    console.log("\n" + "=".repeat(80));
    console.log("📊 이벤트 요약");
    console.log("=".repeat(80));
    console.log(
      `기간: ${period.start.toLocaleTimeString(
        "ko-KR"
      )} ~ ${period.end.toLocaleTimeString("ko-KR")}`
    );
    console.log(`총 이벤트 수: ${count}개`);
    console.log("-".repeat(80));
    console.log(summary);
    console.log("=".repeat(80) + "\n");
  }
}
