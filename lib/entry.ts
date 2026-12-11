export const SESSION_KEY = "kkeujeokk:entered";

/**
 * 한 브라우저 탭 세션의 첫 화면이 쓰기 화면(/write)인데 오늘 일기를 아직 쓰지 않았다면 홈으로 먼저 보낸다.
 * 서비스를 처음 쓰는 사람도 일기가 없으므로 여기에 포함된다.
 * 앱 안에서 쓰기 탭으로 이동하는 경우와, 같은 세션에서 새로고침하는 경우에는 보내지 않는다.
 */
export function shouldEnterViaHome(input: {
  pathname: string;
  firstInSession: boolean;
  writtenToday: boolean;
}): boolean {
  return input.firstInSession && input.pathname === "/write" && !input.writtenToday;
}
