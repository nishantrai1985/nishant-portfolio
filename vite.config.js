import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main:    resolve(__dirname, 'index.html'),
        journey: resolve(__dirname, 'journey.html'),
        caseMyCommute: resolve(__dirname, 'case-my-commute.html'),
        caseDroneMobility: resolve(__dirname, 'case-drone-mobility.html'),
        caseRecurringBusiness: resolve(__dirname, 'case-recurring-business.html'),
        caseDesignSystem:      resolve(__dirname, 'case-design-system.html'),
        caseSAM:               resolve(__dirname, 'case-sam.html'),
        blogAIModels101:       resolve(__dirname, 'blog-ai-models-101.html'),
        blogFutureProofingUX:  resolve(__dirname, 'blog-future-proofing-ux.html'),
      },
    },
  },
})
