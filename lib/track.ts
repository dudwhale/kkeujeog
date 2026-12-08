type Events = {
  expression_saved: { saved_count: number; deselected_count: number };
};

/**
 * 이벤트 전송 지점. 수집 도구가 정해지면 이 함수만 바꾼다.
 * 일기 원문이나 표현 내용은 담지 않는다.
 */
export function track<Name extends keyof Events>(name: Name, properties: Events[Name]): void {
  console.info("[event]", name, properties);
}
