/**
 * 지금 배포의 버전. 모든 이벤트의 `app_version`이 되고, 처음 온 사용자의 `first_version`이 된다.
 * 2차 개선을 배포할 때 이 값만 "v2"로 바꾼다. 영문 소문자·숫자·밑줄만 쓴다.
 */
export const APP_VERSION: string = "v1";

export const MAX_INPUT_LENGTH = 200;
export const MAX_REASONS = 3;
export const MAX_EXPRESSIONS = 3;

export const CLIENT_TIMEOUT_MS = 15_000;
export const SERVER_TIMEOUT_MS = 13_000;

// AI 호출이 일시 오류(과부하·분당 제한·5xx)로 빨리 실패했을 때 1회만 다시 부른다.
// 첫 시도가 이 시간 안에 끝났을 때만 하고, 두 번째 시도의 제한은 SERVER_TIMEOUT_MS에서 지난 시간을 뺀 값이다.
export const RETRY_DELAY_MS = 700;
export const RETRY_MAX_ELAPSED_MS = 6_000;

export const MAX_TOKENS = 1024; // 사고 토큰 포함. 측정값은 PRD 6.4
export const DAILY_LIMIT = 50; // IP당 하루. 같은 와이파이·통신사 공용 IP를 함께 쓰는 사람을 고려한 값
export const DEFAULT_DAILY_GLOBAL_LIMIT = 300; // 서비스 전체 하루. 환경 변수 DAILY_GLOBAL_LIMIT으로 바꾼다.
