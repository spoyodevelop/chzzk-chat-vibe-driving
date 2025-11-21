import "dotenv/config";
import { ChzzkClient, donationTypeName } from "chzzk";
import { config, updateConfig } from "./config.js";
import { EventCollector } from "./eventCollector.js";
import { EventSummarizer } from "./summarizer.js";
import { TextToSpeech } from "./tts.js";

// ========================================
// 초기 설정
// ========================================

// 요약 주기 변경 (필요시 주석 해제하여 사용)
// updateConfig("summaryInterval", 30 * 1000); // 30초로 변경
// updateConfig("summaryInterval", 2 * 60 * 1000); // 2분으로 변경

// 로그인 옵션 (선택사항)
const options = {
  nidAuth: process.env.NID_AUT,
  nidSession: process.env.NID_SES,
};

// ========================================
// 클라이언트 및 모듈 초기화
// ========================================

const client = new ChzzkClient(options);
const eventCollector = new EventCollector();
const summarizer = new EventSummarizer();
const tts = new TextToSpeech(config.ttsEnabled, config.ttsVoice);

// 채팅 인스턴스 생성
// 나중에 env로 뽑으면 좋을듯?
const chzzkChat = client.chat({
  channelId: "1906dd57f578c255feca54700bcccfc9",
  pollInterval: 300,
});

// ========================================
// 요약 스케줄러
// ========================================

let summaryInterval = null;

/**
 * 주기적 요약 시작
 */
function startSummarizer() {
  console.log(
    `[Summarizer] 요약 시작 - ${
      config.summaryInterval / 1000
    }초마다 실행됩니다.`
  );

  summaryInterval = setInterval(async () => {
    const eventData = eventCollector.flush();

    if (eventData.count > 0) {
      try {
        console.log(`\n[Summarizer] ${eventData.count}개 이벤트 요약 중...`);
        const summary = await summarizer.summarize(eventData);
        EventSummarizer.printSummary(summary, eventData);

        // TTS로 요약 내용 읽기
        if (config.ttsEnabled && summary) {
          await tts.speak(summary, { speed: config.ttsSpeed });
        }
      } catch (error) {
        console.error("[Summarizer] 요약 실패:", error.message);
      }
    } else {
      console.log(
        `[Summarizer] 수집된 이벤트가 없습니다. (${new Date().toLocaleTimeString(
          "ko-KR"
        )})`
      );
    }
  }, config.summaryInterval);
}

/**
 * 요약 스케줄러 중지
 */
function stopSummarizer() {
  if (summaryInterval) {
    clearInterval(summaryInterval);
    summaryInterval = null;
    console.log("[Summarizer] 요약 중지");
  }
}

// ========================================
// 치지직 이벤트 핸들러
// ========================================

chzzkChat.on("connect", () => {
  console.log("✅ Connected to Chzzk");
  chzzkChat.requestRecentChat(50);

  // 연결 성공 시 요약 시작
  startSummarizer();
});

// 재연결 (방송 시작 시)
chzzkChat.on("reconnect", (newChatChannelId) => {
  console.log(`🔄 Reconnected to ${newChatChannelId}`);
});

// 일반 채팅
chzzkChat.on("chat", (chat) => {
  const message = chat.hidden ? "[블라인드 처리 됨]" : chat.message;

  // 실시간 콘솔 출력 (선택사항 - 필요 없으면 주석 처리)
  console.log(`💬 ${chat.profile.nickname}: ${message}`);

  // 이벤트 수집
  eventCollector.addChat(chat.profile.nickname, message);
});

// 후원
chzzkChat.on("donation", (donation) => {
  const nickname = donation.profile?.nickname ?? "익명의 후원자";
  const amount = donation.extras.payAmount;
  const type = donationTypeName(donation.extras.donationType);
  const message = donation.message || "";

  // 실시간 콘솔 출력 (선택사항 - 필요 없으면 주석 처리)
  console.log(`\n💰 ${nickname} 님의 ${amount}원 ${type}`);
  if (message) {
    console.log(`   └─ ${message}`);
  }
  console.log();

  // 이벤트 수집
  eventCollector.addDonation(nickname, amount, type, message);
});

// 구독
chzzkChat.on("subscription", (subscription) => {
  const nickname = subscription.profile.nickname;
  const month = subscription.extras.month;
  const tierName = subscription.extras.tierName;

  // 실시간 콘솔 출력 (선택사항 - 필요 없으면 주석 처리)
  console.log(`⭐ ${nickname} 님이 ${month} 개월 동안 ${tierName} 구독중`);

  // 이벤트 수집
  eventCollector.addSubscription(nickname, month, tierName);
});

// 시스템 메시지 (채팅 제한, 활동 제한, 운영자 임명 등)
chzzkChat.on("systemMessage", (systemMessage) => {
  const description = systemMessage.extras.description;

  // 실시간 콘솔 출력 (선택사항 - 필요 없으면 주석 처리)
  console.log(`🔔 ${description}`);

  // 이벤트 수집
  eventCollector.addSystemMessage(description);
});

// 고정 메시지
chzzkChat.on("notice", (notice) => {
  // 고정 해제 시 null
  if (notice) {
    console.log("📌 고정 메시지:", notice);
  }
});

// ========================================
// 종료 처리
// ========================================

// 프로세스 종료 시 정리 작업
process.on("SIGINT", async () => {
  console.log("\n\n[System] 종료 중...");

  // TTS 중지
  tts.stop();

  // 남은 이벤트 마지막 요약
  const eventData = eventCollector.flush();
  if (eventData.count > 0) {
    try {
      console.log(`[Summarizer] 마지막 ${eventData.count}개 이벤트 요약 중...`);
      const summary = await summarizer.summarize(eventData);
      EventSummarizer.printSummary(summary, eventData);
    } catch (error) {
      console.error("[Summarizer] 마지막 요약 실패:", error.message);
    }
  }

  stopSummarizer();
  await chzzkChat.disconnect();
  console.log("👋 정상 종료되었습니다.");
  process.exit(0);
});

// ========================================
// 채팅 연결 시작
// ========================================

await chzzkChat.connect();
