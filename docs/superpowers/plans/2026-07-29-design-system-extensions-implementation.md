# Design System Extensions Implementation Plan (Phase 2, Sub-project 3 of 4)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the ~20 components/utilities the `/design-system` showcase page needs that don't exist yet — form controls, specialized cards, feedback components, a confirmation dialog, loading primitives, DOM animation utilities, a theme toggle, and a dev-only 3D stats overlay. No showcase page, no business/menu pages.

**Architecture:** shadcn CLI for new Radix primitives (Select, Checkbox, RadioGroup, Alert, Breadcrumb, Progress) — re-themed automatically via existing CSS variables, zero hand-edits to generated color classes. Six card components share one `CardImagePlaceholder` sub-component instead of duplicating gradient/icon/image-vs-placeholder branching six times. DOM animation uses Framer Motion (installed since Phase 1, unused until now); GSAP stays scoped to the 3D world per Sub-project 2's precedent. Fade/slide/scale collapse into one `MotionReveal` component with a `variant` prop rather than five separate components.

**Tech Stack:** shadcn/ui (existing config), Framer Motion, `@react-three/drei` (`Stats`), `next-themes` (existing), Vitest + jsdom + React Testing Library (existing).

## Global Constraints

- No `/design-system` route, no business/menu pages — every deliverable is a reusable component or utility.
- shadcn primitives installed via `npx shadcn@latest add <name>` only — never hand-authored.
- All six card components (`FoodCard`, `CategoryCard`, `ReviewCard`, `OfferCard`, `GalleryCard`, `LoadingCard`) that show an image use the shared `CardImagePlaceholder` — never duplicate its gradient/icon/`<img>`-vs-placeholder branching inline.
- DOM animation (`MotionReveal`, `MagneticButton`, `GlassReflection`) uses Framer Motion. GSAP is not used for anything in this plan (it stays scoped to 3D per Sub-project 2).
- Fade/slide/scale are ONE component (`MotionReveal` with a `variant` prop), not three or five separate components.
- Card image placeholders are icon-on-gradient blocks; every card accepts `imageSrc?`/`imageAlt?` so a real image can slot in later with no API change.
- **Dependency drift risk:** this project has repeatedly hit real API drift between what a plan assumes and what's actually installed. Verify shadcn/Radix/Framer Motion API shapes against the actually-installed versions' types before treating a compile error as your own mistake — fix forward with a minimal, disclosed adaptation.
- Testing: pure logic and components with real callback/state behavior (`clampQuantity`, `Chip`, `ConfirmDialog`, `ThemeToggle`) get real Vitest/RTL coverage. Primarily presentational/visual/animation components (cards, `Notification`, `Spinner`, `SearchInput`, `MotionReveal`, `MagneticButton`, `GlassReflection`, `DevStats`) get `tsc`/`eslint` only.
- Every task ends with a commit. Never `git reset`/`git rebase`/amend — fix forward with new commits.
- Package manager: npm only.

---

### Task 1: shadcn primitives batch — Select, Checkbox, RadioGroup, Alert, Breadcrumb, Progress

**Files:**

- Create (via CLI): `src/components/ui/select.tsx`, `src/components/ui/checkbox.tsx`, `src/components/ui/radio-group.tsx`, `src/components/ui/alert.tsx`, `src/components/ui/breadcrumb.tsx`, `src/components/ui/progress.tsx`

**Interfaces:**

- Consumes: existing CSS variables from Phase 2 Sub-project 1 (`bg-primary`, `bg-destructive`, etc.) — no hand-edits needed.
- Produces: `Select`/`SelectTrigger`/`SelectContent`/`SelectItem` etc., `Checkbox`, `RadioGroup`/`RadioGroupItem`, `Alert`/`AlertTitle`/`AlertDescription`, `Breadcrumb`/`BreadcrumbItem`/`BreadcrumbLink`/`BreadcrumbSeparator` etc., `Progress` — `Progress` is consumed by Task 2 (`LoadingScreen` refactor).

- [ ] **Step 1: Install via the shadcn CLI**

Run: `npx shadcn@latest add select checkbox radio-group alert breadcrumb progress`

Do not hand-edit any generated file's color classes — they already reference `bg-primary`/`bg-destructive`/etc., which resolve to the Spice & Ember palette automatically.

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/select.tsx src/components/ui/checkbox.tsx src/components/ui/radio-group.tsx src/components/ui/alert.tsx src/components/ui/breadcrumb.tsx src/components/ui/progress.tsx package.json package-lock.json
git commit -m "feat: install shadcn Select, Checkbox, RadioGroup, Alert, Breadcrumb, Progress"
```

---

### Task 2: Spinner

**Files:**

- Create: `src/components/ui/spinner.tsx`

**Interfaces:**

- Produces: `<Spinner size="sm" | "md" | "lg" className? />`, consumed by Task 3's `Button` loading state.

- [ ] **Step 1: Write `src/components/ui/spinner.tsx`**

```tsx
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const SPINNER_SIZES = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
} as const;

export type SpinnerSize = keyof typeof SPINNER_SIZES;

export interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

export function Spinner({ size = "md", className }: SpinnerProps) {
  return (
    <Loader2
      className={cn(
        "animate-spin text-current",
        SPINNER_SIZES[size],
        className,
      )}
      aria-hidden
    />
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/spinner.tsx
git commit -m "feat: add Spinner"
```

---

### Task 3: Button — glass variant + loading state

**Files:**

- Modify: `src/components/ui/button.tsx`

**Interfaces:**

- Consumes: `Spinner` from Task 2.
- Produces: `buttonVariants`' `variant` gains `"glass"`; `Button` gains a `loading?: boolean` prop.

- [ ] **Step 1: Add the `glass` variant**

In `src/components/ui/button.tsx`, add a new entry to `buttonVariants`' `variants.variant` map (keep all six existing variants — `default`, `destructive`, `outline`, `secondary`, `ghost`, `link` — unchanged):

```ts
glass:
  "border border-highlight/20 bg-background/40 text-foreground backdrop-blur-md hover:bg-background/60",
```

- [ ] **Step 2: Add the `loading` prop**

Replace the `Button` function with:

```tsx
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  }) {
  const Comp = asChild && !loading ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <Spinner size="sm" className="size-4" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  );
}
```

Add the import at the top of the file, alongside the existing imports:

```ts
import { Spinner } from "@/components/ui/spinner";
```

(`loading` forces a plain `<button>` even when `asChild` is true — Radix's `Slot` requires exactly one child, and the loading state renders two, so loading always wins over `asChild`.)

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/button.tsx
git commit -m "feat: add Button glass variant and loading state"
```

---

### Task 4: LoadingScreen refactor — use Progress

**Files:**

- Modify: `src/components/loading/loading-screen.tsx`

**Interfaces:**

- Consumes: `Progress` from Task 1.
- Produces: no public API change to `LoadingScreen` — same `progress?`/`message?` props, same rendered behavior, now backed by the shared `Progress` component instead of a hand-rolled bar.

- [ ] **Step 1: Replace the inline progress bar markup**

In `src/components/loading/loading-screen.tsx`, add the import:

```ts
import { Progress } from "@/components/ui/progress";
```

Replace this block:

```tsx
{
  clampedProgress !== undefined && (
    <div
      role="progressbar"
      aria-valuenow={clampedProgress}
      aria-valuemin={0}
      aria-valuemax={100}
      className="bg-muted h-1 w-48 overflow-hidden rounded-full"
    >
      <div
        className="bg-primary h-full transition-all duration-300"
        style={{ width: `${clampedProgress}%` }}
      />
    </div>
  );
}
```

with:

```tsx
{
  clampedProgress !== undefined && (
    <Progress value={clampedProgress} className="h-1 w-48" />
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx vitest run` — expect all existing tests to pass (no regressions).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/loading/loading-screen.tsx
git commit -m "refactor: LoadingScreen uses the shared Progress component"
```

---

### Task 5: SearchInput + QuantitySelector

**Files:**

- Create: `src/components/ui/search-input.tsx`
- Create: `src/components/ui/quantity-selector.tsx`
- Create: `src/components/ui/quantity-selector.test.ts`

**Interfaces:**

- Consumes: `Input` and `Button` (existing).
- Produces: `<SearchInput>` (all standard `<input>` props); `clampQuantity(value, min, max): number` (pure, tested) and `<QuantitySelector value onChange min? max? step? disabled? />`.

- [ ] **Step 1: Write `src/components/ui/search-input.tsx`**

```tsx
import type { ComponentProps } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SearchInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className="relative">
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <Input type="search" className={cn("pl-9", className)} {...props} />
    </div>
  );
}
```

- [ ] **Step 2: Write the failing test for `clampQuantity`**

```ts
// src/components/ui/quantity-selector.test.ts
import { describe, expect, it } from "vitest";
import { clampQuantity } from "./quantity-selector";

describe("clampQuantity", () => {
  it("passes through values already in range", () => {
    expect(clampQuantity(5, 1, 99)).toBe(5);
  });

  it("clamps values above max down to max", () => {
    expect(clampQuantity(150, 1, 99)).toBe(99);
  });

  it("clamps values below min up to min", () => {
    expect(clampQuantity(0, 1, 99)).toBe(1);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/components/ui/quantity-selector.test.ts`
Expected: FAIL — `Cannot find module './quantity-selector'`

- [ ] **Step 4: Write `src/components/ui/quantity-selector.tsx`**

```tsx
"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function clampQuantity(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  step = 1,
  disabled = false,
}: QuantitySelectorProps) {
  function decrement() {
    onChange(clampQuantity(value - step, min, max));
  }

  function increment() {
    onChange(clampQuantity(value + step, min, max));
  }

  return (
    <div
      className="inline-flex items-center gap-2"
      role="group"
      aria-label="Quantity"
    >
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={decrement}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-3.5" />
      </Button>
      <span className="w-8 text-center font-mono text-sm" aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={increment}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/components/ui/quantity-selector.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 6: Verify**

Run: `npx vitest run` — expect all tests pass.
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/search-input.tsx src/components/ui/quantity-selector.tsx src/components/ui/quantity-selector.test.ts
git commit -m "feat: add SearchInput and QuantitySelector"
```

---

### Task 6: CardImagePlaceholder + FoodCard + CategoryCard

**Files:**

- Create: `src/components/cards/card-image-placeholder.tsx`
- Create: `src/components/cards/food-card.tsx`
- Create: `src/components/cards/category-card.tsx`

**Interfaces:**

- Consumes: `Card`/`CardHeader`/`CardContent`/`CardFooter`, `Badge` (existing).
- Produces: `<CardImagePlaceholder icon src? alt? className? />` — the single shared image-or-placeholder renderer consumed by every card in this and the next task; `<FoodCard>`, `<CategoryCard>`.

- [ ] **Step 1: Write `src/components/cards/card-image-placeholder.tsx`**

```tsx
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CardImagePlaceholderProps {
  icon: LucideIcon;
  src?: string;
  alt?: string;
  className?: string;
}

export function CardImagePlaceholder({
  icon: Icon,
  src,
  alt = "",
  className,
}: CardImagePlaceholderProps) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- placeholder-or-src source is not a known static/remote asset yet
      <img
        src={src}
        alt={alt}
        className={cn("aspect-[4/3] w-full object-cover", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        "from-primary/30 to-accent/30 flex aspect-[4/3] items-center justify-center bg-gradient-to-br",
        className,
      )}
      aria-hidden={!alt}
    >
      <Icon className="text-foreground/40 size-10" />
    </div>
  );
}
```

- [ ] **Step 2: Write `src/components/cards/food-card.tsx`**

```tsx
import type { LucideIcon } from "lucide-react";
import { UtensilsCrossed } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CardImagePlaceholder } from "./card-image-placeholder";
import { cn } from "@/lib/utils";

export interface FoodCardProps {
  name: string;
  price: string;
  description?: string;
  icon?: LucideIcon;
  imageSrc?: string;
  imageAlt?: string;
  badgeLabel?: string;
  badgeVariant?: "spicy" | "fresh" | "gold";
  className?: string;
}

export function FoodCard({
  name,
  price,
  description,
  icon = UtensilsCrossed,
  imageSrc,
  imageAlt = name,
  badgeLabel,
  badgeVariant = "spicy",
  className,
}: FoodCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardImagePlaceholder icon={icon} src={imageSrc} alt={imageAlt} />
      <CardHeader className="pt-6">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-display text-lg">{name}</CardTitle>
          {badgeLabel && <Badge variant={badgeVariant}>{badgeLabel}</Badge>}
        </div>
      </CardHeader>
      {description && (
        <CardContent>
          <p className="text-muted-foreground text-sm">{description}</p>
        </CardContent>
      )}
      <CardFooter className="pb-6">
        <span className="font-mono text-base font-semibold">{price}</span>
      </CardFooter>
    </Card>
  );
}
```

- [ ] **Step 3: Write `src/components/cards/category-card.tsx`**

```tsx
import type { LucideIcon } from "lucide-react";
import { LayoutGrid } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CardImagePlaceholder } from "./card-image-placeholder";
import { cn } from "@/lib/utils";

export interface CategoryCardProps {
  name: string;
  itemCount: number;
  icon?: LucideIcon;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
}

export function CategoryCard({
  name,
  itemCount,
  icon = LayoutGrid,
  imageSrc,
  imageAlt = name,
  className,
}: CategoryCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardImagePlaceholder icon={icon} src={imageSrc} alt={imageAlt} />
      <CardContent className="py-4 text-center">
        <p className="font-display text-base font-semibold">{name}</p>
        <p className="text-muted-foreground font-mono text-xs">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/components/cards/card-image-placeholder.tsx src/components/cards/food-card.tsx src/components/cards/category-card.tsx
git commit -m "feat: add CardImagePlaceholder, FoodCard, CategoryCard"
```

---

### Task 7: ReviewCard + OfferCard + GalleryCard + LoadingCard

**Files:**

- Create: `src/components/cards/review-card.tsx`
- Create: `src/components/cards/offer-card.tsx`
- Create: `src/components/cards/gallery-card.tsx`
- Create: `src/components/cards/loading-card.tsx`

**Interfaces:**

- Consumes: `CardImagePlaceholder` (Task 6), `Card`/`CardHeader`/`CardContent`/`CardFooter`, `Badge`, `Button`, `Skeleton` (existing).
- Produces: `<ReviewCard>`, `<OfferCard>`, `<GalleryCard>`, `<LoadingCard>`.

- [ ] **Step 1: Write `src/components/cards/review-card.tsx`**

```tsx
import { Star, User } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ReviewCardProps {
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
  className?: string;
}

export function ReviewCard({
  reviewerName,
  rating,
  text,
  date,
  className,
}: ReviewCardProps) {
  const clampedRating = Math.min(5, Math.max(0, Math.round(rating)));

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="bg-secondary flex size-9 items-center justify-center rounded-full">
            <User className="text-secondary-foreground size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">{reviewerName}</p>
            <p className="text-muted-foreground font-mono text-xs">{date}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div
          className="flex gap-0.5"
          aria-label={`${clampedRating} out of 5 stars`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              className={cn(
                "size-4",
                index < clampedRating
                  ? "fill-highlight text-highlight"
                  : "text-muted-foreground",
              )}
            />
          ))}
        </div>
        <p className="text-sm">{text}</p>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 2: Write `src/components/cards/offer-card.tsx`**

```tsx
import { Percent } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface OfferCardProps {
  title: string;
  description: string;
  discountLabel: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  className?: string;
}

export function OfferCard({
  title,
  description,
  discountLabel,
  ctaLabel = "Claim offer",
  onCtaClick,
  className,
}: OfferCardProps) {
  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="font-display text-lg">{title}</CardTitle>
          <Badge variant="gold">
            <Percent className="size-3" />
            {discountLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{description}</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
```

- [ ] **Step 3: Write `src/components/cards/gallery-card.tsx`**

```tsx
import { Image as ImageIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { CardImagePlaceholder } from "./card-image-placeholder";
import { cn } from "@/lib/utils";

export interface GalleryCardProps {
  caption: string;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
}

export function GalleryCard({
  caption,
  imageSrc,
  imageAlt = caption,
  className,
}: GalleryCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)}>
      <CardImagePlaceholder icon={ImageIcon} src={imageSrc} alt={imageAlt} />
      <p className="text-muted-foreground px-4 py-3 text-center font-mono text-xs">
        {caption}
      </p>
    </Card>
  );
}
```

- [ ] **Step 4: Write `src/components/cards/loading-card.tsx`**

```tsx
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface LoadingCardProps {
  className?: string;
}

export function LoadingCard({ className }: LoadingCardProps) {
  return (
    <Card className={cn("overflow-hidden py-0", className)} aria-hidden>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <CardHeader className="pt-6">
        <Skeleton className="h-5 w-2/3" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full" />
      </CardContent>
      <CardFooter className="pb-6">
        <Skeleton className="h-4 w-16" />
      </CardFooter>
    </Card>
  );
}
```

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/components/cards/review-card.tsx src/components/cards/offer-card.tsx src/components/cards/gallery-card.tsx src/components/cards/loading-card.tsx
git commit -m "feat: add ReviewCard, OfferCard, GalleryCard, LoadingCard"
```

---

### Task 8: Chip + Notification

**Files:**

- Create: `src/components/ui/chip.tsx`
- Create: `src/components/ui/chip.test.tsx`
- Create: `src/components/feedback/notification.tsx`

**Interfaces:**

- Produces: `<Chip selected? onClick? onRemove? />` (tested); `<Notification icon? title message timestamp onDismiss? />`.

- [ ] **Step 1: Write the failing test for `Chip`**

```tsx
// src/components/ui/chip.test.tsx
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chip } from "./chip";

describe("Chip", () => {
  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Spicy</Chip>);
    await user.click(screen.getByText("Spicy"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls onClick when activated via keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Spicy</Chip>);
    screen.getByRole("button", { name: "Spicy" }).focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls onRemove without triggering onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <Chip onClick={onClick} onRemove={onRemove}>
        Spicy
      </Chip>,
    );
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("reflects selected state via aria-pressed", () => {
    render(
      <Chip onClick={() => {}} selected>
        Spicy
      </Chip>,
    );
    expect(screen.getByRole("button", { name: "Spicy" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/ui/chip.test.tsx`
Expected: FAIL — `Cannot find module './chip'`

- [ ] **Step 3: Write `src/components/ui/chip.tsx`**

```tsx
"use client";

import type { ReactNode, KeyboardEvent, MouseEvent } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}

export function Chip({
  children,
  selected = false,
  onClick,
  onRemove,
  className,
}: ChipProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    if (!onClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  }

  function handleRemoveClick(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    onRemove?.();
  }

  return (
    <span
      className={cn(
        "border-border inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs",
        selected && "bg-primary text-primary-foreground border-transparent",
        onClick && "cursor-pointer",
        className,
      )}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? selected : undefined}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label="Remove"
          className="hover:opacity-70"
          onClick={handleRemoveClick}
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/ui/chip.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 5: Write `src/components/feedback/notification.tsx`**

```tsx
import type { LucideIcon } from "lucide-react";
import { Bell, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotificationProps {
  icon?: LucideIcon;
  title: string;
  message: string;
  timestamp: string;
  onDismiss?: () => void;
  className?: string;
}

export function Notification({
  icon: Icon = Bell,
  title,
  message,
  timestamp,
  onDismiss,
  className,
}: NotificationProps) {
  return (
    <div
      className={cn(
        "border-border bg-card flex gap-3 rounded-lg border p-4",
        className,
      )}
    >
      <div className="bg-secondary flex size-9 shrink-0 items-center justify-center rounded-full">
        <Icon className="text-secondary-foreground size-4" />
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold">{title}</p>
          <span className="text-muted-foreground font-mono text-xs">
            {timestamp}
          </span>
        </div>
        <p className="text-muted-foreground text-sm">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          className="text-muted-foreground hover:text-foreground self-start"
          onClick={onDismiss}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 6: Verify**

Run: `npx vitest run` — expect all tests pass.
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/components/ui/chip.tsx src/components/ui/chip.test.tsx src/components/feedback/notification.tsx
git commit -m "feat: add Chip and Notification"
```

---

### Task 9: ConfirmDialog

**Files:**

- Create: `src/components/dialogs/confirm-dialog.tsx`
- Create: `src/components/dialogs/confirm-dialog.test.tsx`

**Interfaces:**

- Consumes: `Dialog`/`DialogContent`/`DialogHeader`/`DialogFooter`/`DialogTitle`/`DialogDescription`, `Button` (existing).
- Produces: `<ConfirmDialog open onOpenChange title description? confirmLabel? cancelLabel? onConfirm variant? />`.

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/dialogs/confirm-dialog.test.tsx
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "./confirm-dialog";

describe("ConfirmDialog", () => {
  it("calls onConfirm and closes when the confirm button is clicked", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete item?"
        onConfirm={onConfirm}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes without calling onConfirm when cancel is clicked", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Delete item?"
        onConfirm={onConfirm}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("renders custom labels", () => {
    render(
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="Delete item?"
        onConfirm={() => {}}
        confirmLabel="Delete"
        cancelLabel="Keep it"
      />,
    );
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep it" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/dialogs/confirm-dialog.test.tsx`
Expected: FAIL — `Cannot find module './confirm-dialog'`

- [ ] **Step 3: Write `src/components/dialogs/confirm-dialog.tsx`**

```tsx
"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  variant?: "default" | "destructive";
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  variant = "default",
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={variant === "destructive" ? "destructive" : "default"}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/dialogs/confirm-dialog.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 5: Verify**

Run: `npx vitest run` — expect all tests pass.
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/components/dialogs/confirm-dialog.tsx src/components/dialogs/confirm-dialog.test.tsx
git commit -m "feat: add ConfirmDialog"
```

---

### Task 10: MotionReveal

**Files:**

- Create: `src/components/motion/motion-reveal.tsx`

**Interfaces:**

- Produces: `<MotionReveal variant? delay? duration? className?>{children}</MotionReveal>`, consumed by the future `/design-system` page to reveal sections.

- [ ] **Step 1: Write `src/components/motion/motion-reveal.tsx`**

```tsx
"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

export type MotionRevealVariant =
  "fade" | "slide-up" | "slide-down" | "slide-left" | "slide-right" | "scale";

const VARIANT_OFFSETS: Record<
  MotionRevealVariant,
  { x?: number; y?: number; scale?: number }
> = {
  fade: {},
  "slide-up": { y: 24 },
  "slide-down": { y: -24 },
  "slide-left": { x: 24 },
  "slide-right": { x: -24 },
  scale: { scale: 0.9 },
};

export interface MotionRevealProps {
  children: ReactNode;
  variant?: MotionRevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
}

export function MotionReveal({
  children,
  variant = "fade",
  delay = 0,
  duration = 0.5,
  className,
}: MotionRevealProps) {
  const offset = VARIANT_OFFSETS[variant];

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/motion/motion-reveal.tsx
git commit -m "feat: add MotionReveal (fade/slide/scale) animation utility"
```

---

### Task 11: MagneticButton + GlassReflection

**Files:**

- Create: `src/components/motion/magnetic-button.tsx`
- Create: `src/components/motion/glass-reflection.tsx`

**Interfaces:**

- Produces: `<MagneticButton strength? className?>{children}</MagneticButton>`; `<GlassReflection className? />` (meant to be placed inside a `relative`-positioned glass surface).

- [ ] **Step 1: Write `src/components/motion/magnetic-button.tsx`**

```tsx
"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export interface MagneticButtonProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticButton({
  children,
  strength = 0.4,
  className,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 150, damping: 15 });
  const springY = useSpring(y, { stiffness: 150, damping: 15 });

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    x.set((event.clientX - bounds.left - bounds.width / 2) * strength);
    y.set((event.clientY - bounds.top - bounds.height / 2) * strength);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 2: Write `src/components/motion/glass-reflection.tsx`**

```tsx
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlassReflectionProps {
  className?: string;
}

export function GlassReflection({ className }: GlassReflectionProps) {
  return (
    <motion.div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className,
      )}
      initial="rest"
      whileHover="sweep"
    >
      <motion.div
        className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        variants={{
          rest: { x: "0%" },
          sweep: { x: "300%" },
        }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/components/motion/magnetic-button.tsx src/components/motion/glass-reflection.tsx
git commit -m "feat: add MagneticButton and GlassReflection"
```

---

### Task 12: ThemeToggle + DevStats

**Files:**

- Create: `src/components/theme-toggle.tsx`
- Create: `src/components/theme-toggle.test.tsx`
- Create: `src/components/3d/dev-stats.tsx`

**Interfaces:**

- Consumes: `useTheme` from `next-themes` (existing), `Button` (existing); Drei's `Stats` (existing dependency).
- Produces: `<ThemeToggle />` (tested); `<DevStats />`, matching `DevOrbitControls`' dev-only gating pattern exactly.

- [ ] **Step 1: Write the failing test for `ThemeToggle`**

```tsx
// src/components/theme-toggle.test.tsx
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockUseTheme, mockSetTheme } = vi.hoisted(() => {
  const mockSetTheme = vi.fn();
  const mockUseTheme = vi.fn(() => ({
    resolvedTheme: "dark",
    setTheme: mockSetTheme,
  }));
  return { mockUseTheme, mockSetTheme };
});

vi.mock("next-themes", () => ({
  useTheme: mockUseTheme,
}));

import { ThemeToggle } from "./theme-toggle";

describe("ThemeToggle", () => {
  it("switches from dark to light when clicked", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(
      screen.getByRole("button", { name: "Switch to light theme" }),
    );
    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("switches from light to dark when clicked", async () => {
    mockUseTheme.mockReturnValueOnce({
      resolvedTheme: "light",
      setTheme: mockSetTheme,
    });
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/theme-toggle.test.tsx`
Expected: FAIL — `Cannot find module './theme-toggle'`

- [ ] **Step 3: Write `src/components/theme-toggle.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" aria-label="Toggle theme" disabled />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/theme-toggle.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Write `src/components/3d/dev-stats.tsx`**

```tsx
"use client";

import { Stats } from "@react-three/drei";

export function DevStats() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return <Stats />;
}
```

- [ ] **Step 6: Verify**

Run: `npx vitest run` — expect all tests pass (full suite, no regressions).
Run: `npx tsc --noEmit` — expect exit 0.
Run: `npm run lint` — expect exit 0.
Run: `npm run build` — expect the established baseline result (either exits 0, or fails with the already-documented sandbox `@vercel/nft`/EPERM issue, unrelated to this change).

- [ ] **Step 7: Commit**

```bash
git add src/components/theme-toggle.tsx src/components/theme-toggle.test.tsx src/components/3d/dev-stats.tsx
git commit -m "feat: add ThemeToggle and DevStats"
```

---

## Self-Review Notes

- **Spec coverage:** Select/Checkbox/RadioGroup/Alert/Breadcrumb/Progress (Task 1), Spinner (Task 2), Button glass/loading (Task 3), LoadingScreen refactor (Task 4), SearchInput/QuantitySelector (Task 5), all 6 cards (Tasks 6-7), Chip/Notification (Task 8), ConfirmDialog (Task 9), MotionReveal (Task 10), MagneticButton/GlassReflection (Task 11), ThemeToggle/DevStats (Task 12) — every spec item covered.
- **Placeholder scan:** no TBD/TODO; every step has literal code or an exact command.
- **Type consistency:** `CardImagePlaceholder`'s `icon`/`src`/`alt` props (Task 6) used identically across `FoodCard`, `CategoryCard` (Task 6), `GalleryCard` (Task 7). `Spinner`'s `size` prop (Task 2) matches its usage in `Button` (Task 3). `Progress`'s `value` prop (Task 1, shadcn-generated) matches its usage in `LoadingScreen` (Task 4). `clampQuantity` defined and consumed within the same file/task (Task 5) — no cross-task drift.
- **Dependency ordering respected:** Spinner (Task 2) precedes Button's loading state (Task 3); Progress (Task 1) precedes the LoadingScreen refactor (Task 4); CardImagePlaceholder (Task 6) precedes GalleryCard (Task 7).
