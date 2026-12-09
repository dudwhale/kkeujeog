type Props = { question: string; questionKo: string; original: string };

export function LoadingView({ question, questionKo, original }: Props) {
  return (
    <>
      <div role="status" className="motion-safe:animate-pulse">
        <h2 className="headline">
          AI 첨삭을 통해
          <br />
          영어 문장을 다듬고 있어요...
        </h2>
        <p className="hint mt-3">최대 15초 정도 걸려요</p>
      </div>
      <div className="flex flex-col gap-3">
        <section className="card-muted">
          <h2 className="label">질문</h2>
          <p className="font-semibold text-text-body" lang="en">
            {question}
          </p>
          <p className="hint">{questionKo}</p>
        </section>
        <section className="card">
          <h2 className="label">내가 쓴 문장</h2>
          <p className="text-text-body">{original}</p>
        </section>
      </div>
    </>
  );
}
