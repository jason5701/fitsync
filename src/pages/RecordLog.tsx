import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ExerciseType } from '../types';
import type { User } from 'firebase/auth';
import { addWorkoutLog } from '../services/workoutService';
import { getAICoaching } from '../services/aiCoach';
import { Loader2, Sparkles } from 'lucide-react';

// Props로 user 정보를 받습니다.
export const RecordLog = ({ user }: { user: User }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // 입력 상태 관리
  const [type, setType] = useState<ExerciseType>('WEIGHT');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [condition, setCondition] = useState(5);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async () => {
    if (!title || !content) return alert('제목과 내용을 입력해주세요!');

    setLoading(true);

    try {
      // 1. AI 코칭 (일단 에러 방지를 위해 try-catch로 감쌉니다)
      let aiAdvice = '';
      try {
        // 프로필 정보가 없으면 기본값 사용
        const userProfileStub = `이름: ${user.displayName}`;
        const logSummary = `종목: ${type}, 내용: ${content}, 특이사항: ${feedback}`;
        aiAdvice = await getAICoaching(userProfileStub, logSummary);
      } catch (aiError) {
        console.warn('AI 코칭 실패 (무시하고 저장 진행):', aiError);
        aiAdvice = 'AI 연결 상태가 원활하지 않아 코칭을 건너뛰었습니다.';
      }

      const finalFeedback =
        feedback + (aiAdvice ? `\n\n[🤖 코치]: ${aiAdvice}` : '');

      // 2. 진짜 유저 정보로 DB 저장
      const success = await addWorkoutLog(
        user.uid, // 유저 고유 ID (비밀)
        user.displayName || '익명 회원', // 닉네임
        type,
        content,
        condition,
        finalFeedback
      );

      if (success) {
        alert('기록 완료!');
        navigate('/');
      } else {
        alert('저장 실패 ㅠㅠ 파이어베이스 설정을 확인해주세요.');
      }
    } catch (e) {
      console.error(e);
      alert('오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-5 max-w-2xl mx-auto'>
      <h2 className='text-2xl font-bold mb-6'>운동 일지 기록</h2>

      <div className='space-y-4'>
        {/* 운동 종류 선택 */}
        <div>
          <label className='block text-sm font-medium text-slate-700 mb-2'>
            운동 종류
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ExerciseType)}
            className='w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          >
            <option value='WEIGHT'>웨이트</option>
            <option value='SWIM'>수영</option>
            <option value='RUN'>러닝</option>
            <option value='OTHER'>기타</option>
          </select>
        </div>

        {/* 제목 입력 */}
        <div>
          <label className='block text-sm font-medium text-slate-700 mb-2'>
            제목
          </label>
          <input
            type='text'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='예: 3대 500 도전 1일차'
            className='w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          />
        </div>

        {/* 내용 입력 */}
        <div>
          <label className='block text-sm font-medium text-slate-700 mb-2'>
            운동 내용
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder='예: 벤치프레스 80kg 5x5&#10;스쿼트 120kg 5x5'
            rows={5}
            className='w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          />
        </div>

        {/* 컨디션 입력 */}
        <div>
          <label className='block text-sm font-medium text-slate-700 mb-2'>
            컨디션 (1-10)
          </label>
          <input
            type='number'
            min='1'
            max='10'
            value={condition}
            onChange={(e) => setCondition(Number(e.target.value))}
            className='w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          />
        </div>

        {/* 피드백 입력 */}
        <div>
          <label className='block text-sm font-medium text-slate-700 mb-2'>
            특이사항 / 피드백
          </label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder='예: 어제 잠을 잘 자서 컨디션 좋음. 허리 통증 없음.'
            rows={3}
            className='w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
          />
        </div>

        {/* 버튼 */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className='w-full bg-slate-900 text-white font-bold py-4 rounded-xl mt-4 shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:bg-slate-400'
        >
          {loading ? (
            <>
              <Loader2 className='animate-spin' /> AI가 분석 중입니다...
            </>
          ) : (
            <>
              <Sparkles className='text-yellow-400' /> 기록 저장 및 AI 코칭 받기
            </>
          )}
        </button>
      </div>
    </div>
  );
};
