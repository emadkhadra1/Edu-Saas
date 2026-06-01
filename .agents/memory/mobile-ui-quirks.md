---
name: Mobile UI component quirks
description: Known gotchas with the edusaas-mobile UI components in components/ui.tsx.
---

## SectionHeader — no style prop
`SectionHeader` only accepts `{ title, actionLabel?, onAction? }`. It does NOT accept a `style` prop.
**Fix:** Wrap with `<View style={{ marginTop: N }}><SectionHeader title="..." /></View>`.

## Badge — limited tone values
`Badge` `tone` only accepts: `"info" | "success" | "warning" | "danger" | "neutral" | undefined`.
Values like `"primary"` or `"secondary"` are NOT valid — use `"info"` as the closest substitute for primary.

## Conditional style arrays
Never use `cond ? style : undefined` inside a `style={[...]}` array — TypeScript rejects `undefined` as `ViewStyle`.
**Fix:** Use spread: `style={[baseStyle, ...(cond ? [extraStyle] : [])]}`.

## Card style prop
`Card` accepts a `style` prop of type `ViewStyle` (or array). Can pass `flexDirection: "row-reverse"` etc. inline.

## Why
These quirks come from the strict TypeScript types in `components/ui.tsx` and are not obvious from usage.
