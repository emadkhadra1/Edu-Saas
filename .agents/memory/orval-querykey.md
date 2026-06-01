---
name: Orval hooks queryKey requirement
description: All generated orval hooks in this project require explicit queryKey in their query options.
---

## Rule
When calling any generated orval hook (e.g. `useGetParentChildren`, `useGetParentChildProgress`), you MUST provide a `queryKey` inside the `query` options object. Passing only `{ enabled: boolean }` causes TS2741 ("Property 'queryKey' is missing").

## How to apply
Import the matching `get*QueryKey` function and pass it:
```ts
import { useGetParentChildren, getGetParentChildrenQueryKey } from "@workspace/api-client-react";

useGetParentChildren(id, {
  query: {
    enabled: !!id,
    queryKey: getGetParentChildrenQueryKey(id),
  },
});
```
The naming pattern: hook `useGetXxx(a, b)` → queryKey function `getGetXxxQueryKey(a, b)`. For `useListXxx` → `getListXxxQueryKey`.

**Why:** The orval config generates hooks that use `UseQueryOptions` with a required `queryKey` field, unlike standard react-query where queryKey is optional when derived from hook args.
