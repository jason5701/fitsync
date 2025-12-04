import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'soft' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'icon';
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) => {
  const baseStyles =
    'font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 disabled:opacity-70 disabled:cursor-not-allowed';

  const variants = {
    // 1. 그라데이션 (AI 등 강조)
    primary:
      'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 shadow-md hover:shadow-lg',
    // 2. 솔리드 블루 (기본 강조)
    secondary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
    // 3. 연한 블루 (보조 버튼: 팔로우, 복사 등)
    soft: 'bg-blue-50 text-blue-600 hover:bg-blue-100',
    // 4. 아웃라인 (저장 등)
    outline:
      'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm',
    // 5. 고스트 (취소, 메뉴 등)
    ghost: 'text-slate-500 hover:bg-slate-100 hover:text-slate-700',
    // 6. 위험 (삭제 등)
    danger: 'text-red-500 hover:bg-red-50',
  };

  const sizes = {
    xs: 'h-7 px-2 text-[10px]',
    sm: 'h-9 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
    icon: 'p-2 aspect-square', // 아이콘 전용
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
