const API_URL = 'http://localhost:3000'

// A wrapper around standard fetch that automatically includes our cookies
export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include', // <-- THIS IS THE MAGIC KEY FOR COOKIE AUTH!
  })
  
  const data = await response.json().catch(() => ({}))
  
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }
  
  return data
}