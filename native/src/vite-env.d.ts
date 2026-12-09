// Shared web code reads import.meta.env (Vite). On the phone it's never reached
// (status.ts checks __BUILD_ID__ first), but TypeScript needs to know the shape.
interface ImportMeta {
  readonly env: { readonly DEV: boolean; readonly PROD: boolean; readonly [k: string]: unknown };
}
