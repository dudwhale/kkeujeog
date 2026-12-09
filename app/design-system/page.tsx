import type { Metadata } from "next";
import { ArrowRightIcon, BookmarkIcon, CheckIcon, PlusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "디자인 시스템 · 끄적" };

const BUTTON_VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const;
const BUTTON_ICON_SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;
const BADGE_VARIANTS = ["default", "secondary", "destructive", "outline", "ghost", "link"] as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="border-b border-line pb-2 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="hint">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="page page-wide">
      <h1 className="headline">디자인 시스템</h1>
      <p className="hint">
        shadcn/ui 컴포넌트를 variant와 상태별로 모아 둔 페이지입니다. hover, focus, active는 직접 마우스를
        올리거나 Tab 키로 확인하세요.
      </p>

      <Section title="Button">
        <Row label="variant">
          {BUTTON_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
        </Row>
        <Row label="disabled">
          {BUTTON_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} disabled>
              {variant}
            </Button>
          ))}
        </Row>
        <Row label="aria-invalid">
          <Button variant="outline" aria-invalid>
            outline
          </Button>
          <Button aria-invalid>default</Button>
        </Row>
        <Row label="size">
          {BUTTON_SIZES.map((size) => (
            <Button key={size} size={size}>
              {size}
            </Button>
          ))}
        </Row>
        <Row label="아이콘 + 텍스트 (data-icon)">
          <Button>
            <PlusIcon data-icon="inline-start" />
            추가
          </Button>
          <Button variant="outline">
            다음
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <Button variant="secondary" disabled>
            <CheckIcon data-icon="inline-start" />
            완료
          </Button>
        </Row>
        <Row label="아이콘 전용 (size)">
          {BUTTON_ICON_SIZES.map((size) => (
            <Button key={size} size={size} variant="outline" aria-label={size}>
              <BookmarkIcon />
            </Button>
          ))}
        </Row>
      </Section>

      <Section title="Input">
        <div className="grid gap-4 sm:grid-cols-2">
          <Row label="default (placeholder)">
            <Input placeholder="오늘 있었던 일을 적어 보세요" aria-label="기본" />
          </Row>
          <Row label="value">
            <Input defaultValue="I went for a walk." aria-label="값 있음" />
          </Row>
          <Row label="disabled">
            <Input defaultValue="수정할 수 없어요" disabled aria-label="비활성" />
          </Row>
          <Row label="readOnly">
            <Input defaultValue="읽기 전용" readOnly aria-label="읽기 전용" />
          </Row>
          <Row label="aria-invalid">
            <Input defaultValue="잘못된 값" aria-invalid aria-label="오류" />
          </Row>
          <Row label="type=file">
            <Input type="file" aria-label="파일" />
          </Row>
        </div>
      </Section>

      <Section title="Badge">
        <Row label="variant">
          {BADGE_VARIANTS.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
        </Row>
        <Row label="아이콘 (data-icon)">
          <Badge>
            <CheckIcon data-icon="inline-start" />
            저장됨
          </Badge>
          <Badge variant="outline">
            새 표현
            <ArrowRightIcon data-icon="inline-end" />
          </Badge>
        </Row>
        <Row label="링크로 렌더링 (render, hover)">
          <Badge variant="secondary" render={<a href="#badge-link" />}>
            secondary link
          </Badge>
          <Badge render={<a href="#badge-link" />}>default link</Badge>
        </Row>
        <Row label="aria-invalid">
          <Badge variant="outline" aria-invalid>
            invalid
          </Badge>
        </Row>
      </Section>

      <Section title="Card">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>기본 카드</CardTitle>
              <CardDescription>제목과 설명, 본문, 푸터로 구성합니다.</CardDescription>
              <CardAction>
                <Badge variant="secondary">New</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>오늘의 한 줄 일기를 남겨 보세요.</CardContent>
            <CardFooter className="gap-2">
              <Button>저장</Button>
              <Button variant="outline">취소</Button>
            </CardFooter>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>작은 카드 (size=sm)</CardTitle>
              <CardDescription>안쪽 여백이 줄어듭니다.</CardDescription>
            </CardHeader>
            <CardContent>
              <Input placeholder="입력창을 넣을 수 있어요" aria-label="카드 입력" />
            </CardContent>
          </Card>
          <Card>
            <CardContent>헤더와 푸터 없이 본문만 있는 카드</CardContent>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>제목만</CardTitle>
            </CardHeader>
          </Card>
        </div>
      </Section>

      <Section title="Dialog">
        <Row label="기본 (닫기 버튼 + 푸터)">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>기본 열기</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>일기를 삭제할까요?</DialogTitle>
                <DialogDescription>삭제한 일기는 되돌릴 수 없어요.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>취소</DialogClose>
                <DialogClose render={<Button variant="destructive" />}>삭제</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Row>
        <Row label="입력 폼 포함">
          <Dialog>
            <DialogTrigger render={<Button />}>폼 열기</DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <form className="grid gap-6">
                <DialogHeader>
                  <DialogTitle>표현 이름 바꾸기</DialogTitle>
                  <DialogDescription>저장한 표현의 이름을 수정합니다.</DialogDescription>
                </DialogHeader>
                <Input name="name" defaultValue="take a walk" aria-label="표현 이름" />
                <DialogFooter>
                  <DialogClose render={<Button type="button" variant="outline" />}>취소</DialogClose>
                  <Button type="submit">저장</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </Row>
        <Row label="닫기 버튼 없음 (showCloseButton=false)">
          <Dialog>
            <DialogTrigger render={<Button variant="secondary" />}>X 없이 열기</DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogHeader>
                <DialogTitle>저장했어요</DialogTitle>
                <DialogDescription>표현 노트에서 다시 볼 수 있어요.</DialogDescription>
              </DialogHeader>
              <DialogFooter showCloseButton />
            </DialogContent>
          </Dialog>
        </Row>
      </Section>
    </div>
  );
}
