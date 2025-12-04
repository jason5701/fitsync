import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export const getAICoaching = async (
  userProfile: string,
  workoutLog: string
) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `
      당신은 20년 경력의 베테랑 헬스 트레이너이자 재활 전문가입니다.
      아래 회원의 정보를 바탕으로, 오늘의 운동 기록에 대해 전문적인 피드백과 주의사항을 짧고 굵게(3문장 이내) 코칭해주세요.
      
      [회원 정보]
      ${userProfile}

      [오늘 운동 기록]
      ${workoutLog}

      [조건]
      1. 회원의 부상 이력(지병)과 운동 내용이 충돌하면 즉시 경고하세요.
      2. 칭찬보다는 냉철한 조언 위주로 하세요.
      3. 말투는 정중하지만 단호하게 하세요.
      4. **답변 길이는 공백 포함 200자 내외로 제한합니다. (매우 중요)**
      5. 운동 관련 내용이 아니라면 선생님이 아이를 혼내듯 운동내용을 쓰라고 혼내세요.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('AI 코칭 실패:', error);
    // 에러가 나더라도 사용자가 알 수 있게 메시지 반환
    return '죄송합니다. AI 트레이너 연결 상태가 좋지 않아 조언을 불러오지 못했습니다.';
  }
};

export const getWeeklyReport = async (userProfile: string, logs: string[]) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' }); // 최신 모델 사용

    // 로그들을 하나의 문자열로 합침
    const logsText = logs
      .map((log, index) => `[기록 ${index + 1}] ${log}`)
      .join('\n');

    const prompt = `
      당신은 데이터 기반 헬스 컨설턴트입니다.
      회원의 최근 운동 기록들을 종합적으로 분석하여 요약 리포트를 작성해주세요.
      
      [회원 정보]
      ${userProfile}

      [최근 운동 기록]
      ${logsText}

      [요청 사항]
      1. **총평**: 전체적인 운동 강도와 빈도, 균형에 대한 평가 (2문장).
      2. **강점**: 잘하고 있는 점 (2가지).
      3. **약점 및 개선점**: 부족하거나 위험해 보이는 점과 구체적인 해결책 (2가지).
      4. **다음 주 추천**: 다음 주에 집중해야 할 운동이나 루틴 제안.
      
      * 말투는 정중하고 전문적인 "해요"체를 사용하세요.
      * 마크다운 형식으로 작성해주세요.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('리포트 생성 실패:', error);
    return '죄송합니다. 운동 기록을 분석하는 데 실패했습니다.';
  }
};
