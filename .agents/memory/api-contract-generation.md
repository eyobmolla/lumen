---
name: API contract generation
description: OpenAPI and generated validation compatibility in this workspace
---

The current Orval/Zod setup emits `zod.int()` for OpenAPI integer schemas, while the workspace catalog is on Zod 3. Use numeric schemas for generated contracts unless the workspace Zod generation strategy is deliberately upgraded together.

**Why:** Code generation itself succeeds, but the chained library typecheck fails when generated Zod 4-only helpers meet the installed Zod 3 package.

**How to apply:** After changing `lib/api-spec/openapi.yaml`, run codegen and the library typecheck before using new generated hooks or server validators.