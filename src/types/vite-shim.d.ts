declare module 'vite' {
    // Minimal compatible declarations used in this workspace.
    export function defineConfig<T = any>(config: T): T;
    // LibraryOptions is referenced by some tooling; declare as an open type for now.
    export type LibraryOptions = any;
}

declare module 'vite/client' {
    // Keep the module so TS doesn't complain when vite/client is referenced in tsconfig types
}
