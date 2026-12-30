export const apiRoot =
  (import.meta.env.VITE_SAJU_API || 'https://st-future-api.play00.workers.dev').replace(/\/$/, '') + '/v1'
