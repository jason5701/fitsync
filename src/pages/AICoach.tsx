import { useState } from 'react';
import { BrainCircuit, Loader2, RefreshCw, FileText } from 'lucide-react';
import { getWeeklyReport } from '../services/aiCoach';
import { getMyRecentLogs } from '../services/workoutService';
import { getUserProfile } from '../services/userService'; // 유저 상세 정보 가져오기
import { auth } from '../lib/firebase';

export const AICoach = () => {
  const [report, setReport] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const user = auth.currentUser;

  const generateReport = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // 1. [업그레이드] DB에서 내 상세 정보(지병, 목표 등) 가져오기
      const profileData = await getUserProfile(user.uid);

      // AI에게 보낼 프로필 문자열 구성
      const userProfileStr = profileData
        ? `
        - 이름/닉네임: ${profileData.nickname}
        - 현재 목표: ${profileData.goal || '없음'}
        - 보유 질환/부상(매우 중요): ${
          profileData.diseases?.join(', ') || '없음'
        }
        - 신체 특징/유연성: ${profileData.flexibilities?.join(', ') || '없음'}
      `
        : `이름: ${user.displayName}`;

      // 2. [업그레이드] 운동 기록을 30개(약 한 달 치)로 늘려서 가져오기
      const logs = await getMyRecentLogs(user.uid, 30);

      if (logs.length === 0) {
        setReport(
          '분석할 운동 기록이 없습니다. 먼저 운동 일지를 작성해주세요!'
        );
        setLoading(false);
        return;
      }

      // 3. AI 리포트 생성 요청 (상세 정보 + 30개 기록 전송)
      const result = await getWeeklyReport(userProfileStr, logs);
      setReport(result);
    } catch (error) {
      console.error(error);
      setReport('오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='max-w-3xl mx-auto h-full flex flex-col'>
      <div className='flex items-center justify-between mb-8 shrink-0'>
        <div>
          <h1 className='text-2xl font-extrabold text-slate-900 flex items-center gap-2'>
            <BrainCircuit className='text-blue-600' /> AI 코칭 리포트
          </h1>
          <p className='text-slate-500 mt-1 text-sm md:text-base'>
            내 신체 정보와 최근 한 달간의 기록을 정밀 분석합니다.
          </p>
        </div>
        <button
          onClick={generateReport}
          disabled={loading}
          className='bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-slate-800 transition-colors shadow-lg disabled:opacity-70'
        >
          {loading ? (
            <Loader2 size={18} className='animate-spin' />
          ) : (
            <RefreshCw size={18} />
          )}
          {loading ? '분석 중...' : '리포트 생성'}
        </button>
      </div>

      <div className='bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex-1 min-h-[400px] relative overflow-hidden'>
        {loading ? (
          <div className='h-full flex flex-col items-center justify-center py-20 text-slate-400 gap-4'>
            <Loader2 size={48} className='animate-spin text-blue-600' />
            <div className='text-center'>
              <p className='animate-pulse font-bold text-slate-700 text-lg mb-1'>
                데이터를 분석하고 있습니다...
              </p>
              <p className='text-xs'>
                지병 및 부상 이력 체크 중 • 운동 패턴 분석 중
              </p>
            </div>
          </div>
        ) : report ? (
          <div className='prose prose-slate prose-sm md:prose-base max-w-none h-full overflow-y-auto custom-scrollbar pr-2'>
            {/* AI 응답을 줄바꿈 처리하여 보여줌 */}
            <div className='whitespace-pre-line leading-relaxed text-slate-700 font-medium'>
              {report}
            </div>
          </div>
        ) : (
          <div className='h-full flex flex-col items-center justify-center text-slate-400 gap-4 absolute inset-0'>
            <div className='w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-2'>
              <FileText size={40} className='text-slate-300' />
            </div>
            <div className='text-center'>
              <p className='font-bold text-slate-600 mb-1'>
                아직 생성된 리포트가 없습니다.
              </p>
              <p className='text-sm'>
                우측 상단 '리포트 생성' 버튼을 눌러보세요!
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
