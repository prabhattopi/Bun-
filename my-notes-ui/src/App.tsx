import { useState, useEffect } from 'react'
import { apiFetch } from './api'

// Define our Note Type
interface Note {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [notes, setNotes] = useState<Note[]>([])
  
  // Auth Form State
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  // New Note State
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')

  // Check if we are already logged in when the app loads
  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const data = await apiFetch('/notes')
      setNotes(data)
      setIsAuthenticated(true) // If we can fetch notes, our cookie is valid!
    } catch (error) {
      setIsAuthenticated(false) // No valid cookie
    }
  }

  // --- AUTHENTICATION HANDLERS ---
  const handleAuth = async (action: 'login' | 'register') => {
    try {
      setAuthError('')
      await apiFetch(`/auth/${action}`, {
        method: 'POST',
        body: JSON.stringify({ username, password })
      })
      if (action === 'register') {
        alert('Registered successfully! Logging you in...')
        handleAuth('login')
      } else {
        fetchNotes() // Fetch notes on successful login
      }
    } catch (err: any) {
      setAuthError(err.message)
    }
  }

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' })
    setIsAuthenticated(false)
    setNotes([])
  }

  // --- NOTES HANDLERS ---
  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await apiFetch('/notes', {
        method: 'POST',
        body: JSON.stringify({ title: newTitle, content: newContent })
      })
      setNewTitle('')
      setNewContent('')
      fetchNotes() // Refresh the list
    } catch (err: any) {
      alert(err.message)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/notes/${id}`, { method: 'DELETE' })
      fetchNotes()
    } catch (err: any) {
      alert(err.message)
    }
  }

  // --- UI RENDER: LOGIN SCREEN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Secure Notes</h1>
          {authError && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm font-medium">{authError}</div>}
          
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Username" 
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={username} onChange={e => setUsername(e.target.value)}
            />
            <input 
              type="password" 
              placeholder="Password (min 6 chars)" 
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={password} onChange={e => setPassword(e.target.value)}
            />
            
            <div className="flex gap-4 pt-2">
              <button onClick={() => handleAuth('login')} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors">
                Log In
              </button>
              <button onClick={() => handleAuth('register')} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 rounded-lg transition-colors">
                Register
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // --- UI RENDER: NOTES DASHBOARD ---
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-6 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">My Notes</h1>
          <button onClick={handleLogout} className="text-sm font-semibold text-gray-500 hover:text-red-500 transition-colors bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200">
            Sign Out
          </button>
        </header>

        {/* Create Note Form */}
        <form onSubmit={handleCreateNote} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-12">
          <input 
            type="text" 
            placeholder="Note Title" 
            required
            className="w-full text-xl font-bold bg-transparent outline-none placeholder-gray-400 mb-3"
            value={newTitle} onChange={e => setNewTitle(e.target.value)}
          />
          <textarea 
            placeholder="Write something brilliant..." 
            required
            className="w-full text-gray-600 bg-transparent outline-none placeholder-gray-400 resize-none min-h-[100px]"
            value={newContent} onChange={e => setNewContent(e.target.value)}
          />
          <div className="flex justify-end mt-4">
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-full shadow-md transition-transform hover:-translate-y-0.5">
              Save Note
            </button>
          </div>
        </form>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map(note => (
            <div key={note._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group relative flex flex-col h-full">
              <h2 className="text-xl font-bold text-gray-800 mb-2">{note.title}</h2>
              <p className="text-gray-600 whitespace-pre-wrap flex-grow">{note.content}</p>
              
              <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-50">
                <span className="text-xs font-medium text-gray-400">
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
                <button 
                  onClick={() => handleDelete(note._id)}
                  className="text-sm text-red-500 opacity-0 group-hover:opacity-100 font-semibold hover:text-red-700 transition-opacity"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          
          {notes.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400 font-medium">
              You don't have any notes yet. Create your first one above!
            </div>
          )}
        </div>

      </div>
    </div>
  )
}