import type { WorkoutLog } from '../types';

export const DUMMY_LOGS: WorkoutLog[] = [
  {
    id: '1',
    userId: 'dummy_user_1',
    user: '헬창꿈나무',
    type: 'WEIGHT',
    title: '3대 500 도전 1일차',
    date: '방금 전',
    content: '벤치프레스 80kg 5x5\n스쿼트 120kg 5x5\n데드리프트 140kg 1x5',
    condition: 8,
    feedback: '어제 잠을 잘 자서 컨디션 좋음. 허리 통증 없음.',
    likes: 12,
  },
  {
    id: '2',
    userId: 'dummy_user_2',
    user: '물개마왕',
    type: 'SWIM',
    title: '아침 수영 인터벌',
    date: '2시간 전',
    content: '자유형 500m 웜업\n접영 50m x 10set (1분 사이클)\n다운 200m',
    condition: 4,
    feedback: '어깨 회전근개 쪽이 살짝 찝히는 느낌. 내일은 쉬어야겠음.',
    likes: 8,
  },
];
