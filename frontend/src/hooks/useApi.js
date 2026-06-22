import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'

/**
 * Generic hook for API calls with loading / error state management.
 * Usage:
 *   const { data, loading, error, execute } = useApi(apiFunction)
 *   await execute(args)
 */
export function useApi(apiFn, options = {}) {
  const { onSuccess, onError, successMessage } = options
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiFn(...args)
      setData(res.data)
      if (successMessage) toast.success(successMessage)
      if (onSuccess) onSuccess(res.data)
      return res.data
    } catch (err) {
      const message = err.response?.data?.detail || err.message || 'An error occurred'
      setError(message)
      if (onError) onError(err)
      else toast.error(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [apiFn, onSuccess, onError, successMessage])

  return { data, loading, error, execute }
}
