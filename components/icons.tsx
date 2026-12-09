/**
 * 시안(design/)의 아이콘 모양을 따른 아이콘 모음.
 * 24×24 칸에 그리고 색은 글자색(currentColor)을 따른다. 장식이므로 aria-hidden이다.
 * 시안에 없는 보조 아이콘(돋보기, 화살표, 휴지통 등)은 lucide-react를 그대로 쓴다.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false" fill="currentColor" {...props}>
      {children}
    </svg>
  );
}

/** 하단 탭: 집. 늘 채워 그린다. */
export function HomeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M10 20v-5.5h4V20h4.5a1 1 0 0 0 1-1v-7h1.7a.6.6 0 0 0 .4-1.05L12.4 3.3a.6.6 0 0 0-.8 0L3.4 10.95a.6.6 0 0 0 .4 1.05h1.7v7a1 1 0 0 0 1 1z" />
    </Svg>
  );
}

/** 하단 탭: 연필과 밑줄 */
export function WriteIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 16.9V14.3l8.6-8.6 2.6 2.6-8.6 8.6zM16.3 7.2l-2.6-2.6 1.1-1.1a1 1 0 0 1 1.4 0l1.2 1.2a1 1 0 0 1 0 1.4z" />
      <rect x="3" y="19" width="18" height="2" rx="1" />
    </Svg>
  );
}

/** 북마크(윤곽): 하단 탭, 저장하지 않은 표현 */
export function BookmarkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        fillRule="evenodd"
        d="M7 3h10a2 2 0 0 1 2 2v15.2a.5.5 0 0 1-.75.43L12 17.1l-6.25 3.53a.5.5 0 0 1-.75-.43V5a2 2 0 0 1 2-2zm0 2v12.8l5-2.82 5 2.82V5z"
      />
    </Svg>
  );
}

/** 북마크(채움): 활성 탭, 저장한 표현 */
export function BookmarkFilledIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 3h10a2 2 0 0 1 2 2v15.2a.5.5 0 0 1-.75.43L12 17.1l-6.25 3.53a.5.5 0 0 1-.75-.43V5a2 2 0 0 1 2-2z" />
    </Svg>
  );
}

/** 하단 탭: 사람 */
export function PersonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 19.2c0-2.6 4.4-4.2 8-4.2s8 1.6 8 4.2V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
    </Svg>
  );
}

/** 홈 머리글: 알림 */
export function BellIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 22a2.2 2.2 0 0 0 2.2-2.2H9.8A2.2 2.2 0 0 0 12 22z" />
      <path
        fillRule="evenodd"
        d="M18 16v-5c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-1.7 1.7a.8.8 0 0 0 .55 1.3h14.3a.8.8 0 0 0 .55-1.3zm-2 1H8v-6c0-2.5 1.5-4.5 4-4.5s4 2 4 4.5z"
      />
    </Svg>
  );
}

/** 일기 쓰기·표현 노트 머리글: 안내 */
export function InfoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        fillRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 1.6a8.4 8.4 0 1 1 0 16.8 8.4 8.4 0 0 1 0-16.8zM11.2 10.5h1.6v6h-1.6zm0-3h1.6v1.6h-1.6z"
      />
    </Svg>
  );
}

/** 첨삭 평가: 좋아요(채움) */
export function ThumbUpIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2 10.5a1 1 0 0 1 1-1h1.5a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zM7.5 10l3.7-6.9a1.6 1.6 0 0 1 3 1l-.7 4.9h5.3a2 2 0 0 1 1.95 2.4l-1.3 6.8A2.5 2.5 0 0 1 17 20.2H9.5a2 2 0 0 1-2-2z" />
    </Svg>
  );
}

/** 첨삭 평가: 아쉬워요(채움) */
export function ThumbDownIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M22 13.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1H21a1 1 0 0 1 1 1zM16.5 14l-3.7 6.9a1.6 1.6 0 0 1-3-1l.7-4.9H5.2a2 2 0 0 1-1.95-2.4l1.3-6.8A2.5 2.5 0 0 1 7 3.8h7.5a2 2 0 0 1 2 2z" />
    </Svg>
  );
}

/** 검색어 지우기: 회색 원 속의 X */
export function ClearIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        fillRule="evenodd"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.3 12.9-1.4 1.4-2.9-2.9-2.9 2.9-1.4-1.4 2.9-2.9-2.9-2.9 1.4-1.4 2.9 2.9 2.9-2.9 1.4 1.4-2.9 2.9z"
      />
    </Svg>
  );
}

/** 연월 선택 제목 옆의 아래 화살표(채운 삼각형) */
export function CaretIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6.5 9.5h11a.5.5 0 0 1 .35.85l-5.5 5.5a.5.5 0 0 1-.7 0l-5.5-5.5a.5.5 0 0 1 .35-.85z" />
    </Svg>
  );
}

/** 작성 완료 화면의 큰 연필 그림 */
export function DoneIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden focusable="false" {...props}>
      <defs>
        <linearGradient id="done-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff07a" />
          <stop offset="1" stopColor="#ffe336" />
        </linearGradient>
      </defs>
      <path
        d="M18 12c20-2 34 4 28 15S24 44 25 62c.4 6 4 10 9 13"
        fill="none"
        stroke="url(#done-gradient)"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <g transform="rotate(45 64 56)" fill="url(#done-gradient)">
        <rect x="53" y="18" width="22" height="13" rx="3" />
        <rect x="53" y="34" width="22" height="34" rx="2" />
        <path d="M53 71h22l-9 17a2.2 2.2 0 0 1-4 0z" />
      </g>
    </svg>
  );
}
