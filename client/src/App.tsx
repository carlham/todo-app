import { useEffect, useState, type SubmitEvent } from 'react'
import type { Item } from '@mern-ts-app/shared'
import './App.css'

function App() {
  const [items, setItems] = useState<Item[]>([])
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [tipLoading, setTipLoading] = useState<Record<string, boolean>>({})

  async function loadItems() {
    try {
      const res = await fetch('/api/items')
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      const data = (await res.json()) as Item[]
      setItems(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load items')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadItems()
  }, [])

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!name.trim()) return
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      setName('')
      await loadItems()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create item')
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' })
      if (!res.ok && res.status !== 204) throw new Error(`Request failed: ${res.status}`)
      await loadItems()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete item')
    }
  }

  async function handleExplain(id: string) {
    setTipLoading((prev) => ({ ...prev, [id]: true }))
    try {
      const res = await fetch(`/api/items/${id}/explain`, { method: 'POST' })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      const updated = (await res.json()) as Item
      setItems((prev) => prev.map((item) => (item._id === id ? updated : item)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get tip')
    } finally {
      setTipLoading((prev) => ({ ...prev, [id]: false }))
    }
  }

  return (
    <div className="app">
      <h1>Task list</h1>

      <form onSubmit={handleSubmit} className="item-form">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New item name"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <ul className="item-list">
          {items.map((item) => (
            <li key={item._id}>
              <div className="item-row">
                <span>{item.name}</span>
                <span>
                  <button onClick={() => handleExplain(item._id)} disabled={tipLoading[item._id]}>
                    {tipLoading[item._id] ? 'Thinking…' : 'Get tip'}
                  </button>
                  <button onClick={() => handleDelete(item._id)}>Delete</button>
                </span>
              </div>
              {item.explanation && <p className="tip">{item.explanation}</p>}
            </li>
          ))}
          {items.length === 0 && <p>No items yet.</p>}
        </ul>
      )}
    </div>
  )
}

export default App
