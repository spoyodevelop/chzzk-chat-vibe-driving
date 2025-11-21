/**
 * 이벤트 수집 및 관리 모듈
 */

export class EventCollector {
  constructor() {
    this.events = [];
    this.startTime = new Date();
  }

  /**
   * 채팅 이벤트 추가
   * @param {string} nickname - 사용자 닉네임
   * @param {string} message - 채팅 메시지
   */
  addChat(nickname, message) {
    this.events.push({
      type: "chat",
      timestamp: new Date(),
      nickname,
      message,
    });
  }

  /**
   * 후원 이벤트 추가
   * @param {string} nickname - 후원자 닉네임
   * @param {number} amount - 후원 금액
   * @param {string} donationType - 후원 타입
   * @param {string} message - 후원 메시지
   */
  addDonation(nickname, amount, donationType, message = "") {
    this.events.push({
      type: "donation",
      timestamp: new Date(),
      nickname,
      amount,
      donationType,
      message,
    });
  }

  /**
   * 구독 이벤트 추가
   * @param {string} nickname - 구독자 닉네임
   * @param {number} month - 구독 개월 수
   * @param {string} tierName - 구독 티어
   */
  addSubscription(nickname, month, tierName) {
    this.events.push({
      type: "subscription",
      timestamp: new Date(),
      nickname,
      month,
      tierName,
    });
  }

  /**
   * 시스템 메시지 추가
   * @param {string} description - 시스템 메시지 내용
   */
  addSystemMessage(description) {
    this.events.push({
      type: "system",
      timestamp: new Date(),
      description,
    });
  }

  /**
   * 현재 수집된 모든 이벤트 반환 및 초기화
   * @returns {Array} 수집된 이벤트 배열
   */
  flush() {
    const collectedEvents = [...this.events];
    const eventCount = this.events.length;

    this.events = [];
    this.startTime = new Date();

    return {
      events: collectedEvents,
      count: eventCount,
      period: {
        start: this.startTime,
        end: new Date(),
      },
    };
  }

  /**
   * 현재 수집된 이벤트 수 반환
   * @returns {number} 이벤트 수
   */
  getEventCount() {
    return this.events.length;
  }

  /**
   * 이벤트를 텍스트로 포맷팅
   * @param {Array} events - 이벤트 배열
   * @returns {string} 포맷팅된 텍스트
   */
  static formatEvents(events) {
    if (events.length === 0) {
      return "수집된 이벤트가 없습니다.";
    }

    return events
      .map((event) => {
        const time = event.timestamp.toLocaleTimeString("ko-KR");
        switch (event.type) {
          case "chat":
            return `[${time}] ${event.nickname}: ${event.message}`;
          case "donation":
            return `[${time}] 💰 ${event.nickname} - ${event.amount}원 ${
              event.donationType
            }${event.message ? ` (${event.message})` : ""}`;
          case "subscription":
            return `[${time}] ⭐ ${event.nickname} - ${event.month}개월 ${event.tierName} 구독`;
          case "system":
            return `[${time}] 🔔 ${event.description}`;
          default:
            return `[${time}] 알 수 없는 이벤트`;
        }
      })
      .join("\n");
  }
}
