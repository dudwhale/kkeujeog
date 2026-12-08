export function LoadingView({ original }: { original: string }) {
  return (
    <>
      <section className="card">
        <h2 className="label">내가 쓴 문장</h2>
        <p>{original}</p>
      </section>
      <section className="card-muted animate-pulse" role="status">
        <p className="font-semibold">영어 문장으로 다듬고 있어요</p>
        <p className="hint">최대 15초 정도 걸려요.</p>
      </section>
    </>
  );
}
