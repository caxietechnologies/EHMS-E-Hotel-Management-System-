/// <reference types="vite/client" />

declare global {
  interface Window {
    // Chart.js UMD from index.html — no npm types in this project
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Chart: any
  }
}

export {}

