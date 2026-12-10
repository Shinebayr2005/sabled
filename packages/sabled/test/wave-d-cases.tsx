// Wave D samples shared by the behaviour, class-matrix and SSR tests.
import React from "react";
import * as S from "../src";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;

/** Components that forward a ref to a DOM element. */
export const waveD: Record<string, (p: P) => React.ReactElement> = {
  Banner: (p) => (
    <S.Banner title="New" action={<a href="#x">Read more</a>} onClose={() => {}} {...p}>
      Version 2 is out
    </S.Banner>
  ),
  Result: (p) => (
    <S.Result
      status="success"
      title="Paid"
      description="Thanks"
      extra={<S.Button>Home</S.Button>}
      {...p}
    />
  ),
  Overlay: (p) => (
    <div style={{ position: "relative" }}>
      <S.Overlay blur={2} center {...p}>
        <span>On top</span>
      </S.Overlay>
    </div>
  ),
  LoadingOverlay: (p) => (
    <div style={{ position: "relative" }}>
      <S.LoadingOverlay visible showLabel {...p} />
    </div>
  ),
  CircularProgress: (p) => <S.CircularProgress value={40} showValue label="Upload" {...p} />,
  RingProgress: (p) => (
    <S.RingProgress
      sections={[
        { value: 40, color: "primary", label: "Apps" },
        { value: 20, color: "warning", label: "Media" },
      ]}
      label="60%"
      {...p}
    />
  ),
  Meter: (p) => <S.Meter label="Storage" value={72} low={30} high={80} {...p} />,
  Collapse: (p) => (
    <S.Collapse open {...p}>
      <p>Body</p>
    </S.Collapse>
  ),
  FocusTrap: (p) => (
    <S.FocusTrap active={false} {...p}>
      <button>In</button>
    </S.FocusTrap>
  ),
  ClickOutside: (p) => (
    <S.ClickOutside onDismiss={() => {}} {...p}>
      <span>Box</span>
    </S.ClickOutside>
  ),
  ThemeToggle: (p) => <S.ThemeToggle storageKey={false} viewTransition={false} {...p} />,
  Highlight: (p) => (
    <S.Highlight highlight={["re", "act"]} {...p}>
      React components
    </S.Highlight>
  ),
  Truncate: (p) => (
    <S.Truncate position="middle" {...p}>
      {"very-long-file-name-2026-final.pdf"}
    </S.Truncate>
  ),
  Spoiler: (p) => (
    <S.Spoiler {...p}>
      <p>Short text</p>
    </S.Spoiler>
  ),
  Toolbar: (p) => (
    <S.Toolbar aria-label="Format" {...p}>
      <button>Bold</button>
      <button>Italic</button>
      <S.ToolbarSeparator />
      <button>Link</button>
    </S.Toolbar>
  ),
  Pill: (p) => (
    <S.Pill onRemove={() => {}} {...p}>
      React
    </S.Pill>
  ),
  PillGroup: (p) => (
    <S.PillGroup {...p}>
      <S.Pill>One</S.Pill>
      <S.Pill>Two</S.Pill>
    </S.PillGroup>
  ),
  NumberFormatter: (p) => <S.NumberFormatter value={1234.5} currency="USD" locale="en-US" {...p} />,
  RelativeTime: (p) => <S.RelativeTime date={Date.now() - 3600_000} {...p} />,
  InfiniteScroll: (p) => (
    <S.InfiniteScroll hasMore onLoadMore={() => {}} {...p}>
      <p>Row</p>
    </S.InfiniteScroll>
  ),
  Masonry: (p) => (
    <S.Masonry columns={2} {...p}>
      <div>A</div>
      <div>B</div>
      <div>C</div>
    </S.Masonry>
  ),
  SortableList: (p) => (
    <S.SortableList items={["One", "Two"]} getKey={(x: string) => x} onReorder={() => {}} {...p}>
      {(x: string, s: S.SortableItemState) => (
        <div>
          <S.DragHandle {...s.handleProps} /> {x}
        </div>
      )}
    </S.SortableList>
  ),
  Sparkline: (p) => <S.Sparkline data={[1, 4, 2, 6]} aria-label="Visits" {...p} />,
  BarList: (p) => (
    <S.BarList
      data={[
        { name: "/home", value: 120 },
        { name: "/docs", value: 80, href: "#d" },
      ]}
      {...p}
    />
  ),
  DonutChart: (p) => (
    <S.DonutChart
      aria-label="Traffic"
      data={[
        { name: "Direct", value: 40 },
        { name: "Search", value: 35 },
        { name: "Social", value: 25 },
      ]}
      {...p}
    />
  ),
  StatCard: (p) => (
    <S.StatCard
      label="Revenue"
      value="$12,400"
      delta={8.2}
      deltaLabel="vs last month"
      trend={[1, 3, 2, 5]}
      {...p}
    />
  ),
  Dropzone: (p) => <S.Dropzone onDrop={() => {}} accept="image/*" maxSize={2097152} {...p} />,
  Stepper: (p) => (
    <S.Stepper
      steps={[
        { title: "Account", content: <p>One</p> },
        { title: "Profile", content: <p>Two</p> },
      ]}
      {...p}
    />
  ),
};

/** Components without a DOM ref of their own. */
export const waveDNoRef: Record<string, (p: P) => React.ReactElement> = {
  VirtualList: (p) => (
    <S.VirtualList count={50} height={120} aria-label="Rows" {...p}>
      {(i: number) => <span>Row {i}</span>}
    </S.VirtualList>
  ),
  Popconfirm: (p) => (
    <S.Popconfirm title="Delete?" {...p}>
      <S.Button>Delete</S.Button>
    </S.Popconfirm>
  ),
  HoverCard: (p) => (
    <S.HoverCard content="Profile" {...p}>
      <a href="#u">@ana</a>
    </S.HoverCard>
  ),
  AlertDialog: (p) => <S.AlertDialog open={false} onOpenChange={() => {}} title="Sure?" {...p} />,
  Portal: (p) => (
    <S.Portal disabled {...p}>
      <span>Here</span>
    </S.Portal>
  ),
  ErrorBoundary: (p) => (
    <S.ErrorBoundary {...p}>
      <span>Fine</span>
    </S.ErrorBoundary>
  ),
  FileButton: (p) => (
    <S.FileButton onChange={() => {}} {...p}>
      <S.Button>Upload</S.Button>
    </S.FileButton>
  ),
  SignaturePad: (p) => <S.SignaturePad {...p} />,
  Sheet: (p) => <S.Sheet open={false} onOpenChange={() => {}} title="Filters" {...p} />,
  Tour: (p) => <S.Tour open={false} onOpenChange={() => {}} steps={[{ title: "Hi" }]} {...p} />,
};
