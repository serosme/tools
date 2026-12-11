import { $fetch } from '#build/fetch'

export const selfFetch = $fetch.create({
  onResponseError({ response }) {
    const body = response._data as { message?: string } | undefined
    useToast().add({
      color: 'error',
      title: 'Request failed',
      description: body?.message ?? `HTTP ${response.status}`,
    })
  },
  onRequestError({ error }) {
    useToast().add({
      color: 'error',
      title: 'Request failed',
      description: error.message,
    })
  },
})
