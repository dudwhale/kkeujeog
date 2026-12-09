export const MAX_INPUT_LENGTH = 200;
export const MAX_REASONS = 3;
export const MAX_EXPRESSIONS = 3;

export const CLIENT_TIMEOUT_MS = 15_000;
export const SERVER_TIMEOUT_MS = 13_000;

export const MAX_TOKENS = 1024; // 사고 토큰 포함. 측정값은 PRD 6.4
export const DAILY_LIMIT = 20; // IP당 하루
export const DEFAULT_DAILY_GLOBAL_LIMIT = 300; // 서비스 전체 하루. 환경 변수 DAILY_GLOBAL_LIMIT으로 바꾼다.
