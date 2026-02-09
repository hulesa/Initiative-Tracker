import React, { useState, useEffect } from "react"
import {
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from "firebase/auth"
import { deleteField, updateDoc, doc } from "firebase/firestore"

import { auth, db } from "./firebase"
import {
  saveUserItems,
  loadUserItems,
  saveSnapshot,
  loadSnapshots
} from "./firebaseHelpers"

import Header from "./components/Header.jsx"
import defaultImg from "./img/icon-profile.png"
import "./style.css"

/* DND */
import { DndContext, closestCenter } from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

function App() {
  const [user, setUser] = useState(null)
  const [items, setItems] = useState([])
  const [snapshots, setSnapshots] = useState({})
  const [showSnapshots, setShowSnapshots] = useState(false)
  const [selectedSnapshot, setSelectedSnapshot] = useState(null)
  const [loading, setLoading] = useState(true)

  /* ---------- AUTH + LOAD ---------- */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u)

      if (u) {
        setLoading(true)
        const loadedItems = await loadUserItems(u.uid)
        const loadedSnaps = await loadSnapshots(u.uid)

        // fallback pro staré itemy bez order
        const normalized =
          (loadedItems || []).map((i, idx) => ({
            order: i.order ?? idx,
            ...i
          }))

        setItems(normalized)
        setSnapshots(loadedSnaps || {})
        setLoading(false)
      } else {
        setItems([])
        setSnapshots({})
        setLoading(false)
      }
    })

    return unsub
  }, [])

  /* ---------- AUTOSAVE ---------- */
  useEffect(() => {
    if (!user || loading) return
    saveUserItems(user.uid, items)
  }, [items, user, loading])

  /* ---------- SORT ---------- */
  const sortedItems = [...items].sort((a, b) => {
    if (b.number !== a.number) return b.number - a.number
    return a.order - b.order
  })

  /* ---------- ITEMS ---------- */
  const addItem = () => {
    const max = items.length ? Math.max(...items.map(i => i.number)) : 0
    const sameCount = items.filter(i => i.number === max + 1).length

    setItems(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        number: max + 1,
        order: sameCount,
        text: "Nový item",
        image: null
      }
    ])
  }

  const deleteItem = (id) =>
    setItems(prev => prev.filter(i => i.id !== id))

  const updateItemText = (id, text) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, text } : i))

  const updateItemNumber = (id, number) => {
    setItems(prev => {
      const newNumber = Math.max(0, parseInt(number) || 0)
      const item = prev.find(i => i.id === id)

      if (!item) return prev

      // 🔒 pokud se číslo nezměnilo, NEMĚNÍME order
      if (item.number === newNumber) {
        return prev.map(i =>
          i.id === id ? { ...i, number: newNumber } : i
        )
      }

      // 🆕 změna čísla → nový order na konec nové skupiny
      const sameCount = prev.filter(i => i.number === newNumber).length

      return prev.map(i =>
        i.id === id
          ? { ...i, number: newNumber, order: sameCount }
          : i
      )
    })
  }

  const updateItemImage = async (id, file) => {
    const base64 = await fileToBase64(file)
    setItems(prev => prev.map(i => i.id === id ? { ...i, image: base64 } : i))
  }

  /* ---------- DND ---------- */
  const handleDragEnd = (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const activeItem = items.find(i => i.id === active.id)
    const overItem = items.find(i => i.id === over.id)
    if (!activeItem || !overItem) return

    // jen stejné číslo
    if (activeItem.number !== overItem.number) return

    const sameGroup = items
      .filter(i => i.number === activeItem.number)
      .sort((a, b) => a.order - b.order)

    const oldIndex = sameGroup.findIndex(i => i.id === active.id)
    const newIndex = sameGroup.findIndex(i => i.id === over.id)

    const reordered = arrayMove(sameGroup, oldIndex, newIndex)

    setItems(prev =>
      prev.map(i => {
        const idx = reordered.findIndex(r => r.id === i.id)
        return idx !== -1 ? { ...i, order: idx } : i
      })
    )
  }

  /* ---------- SNAPSHOTS ---------- */
  const handleSaveSnapshot = async () => {
    if (!user) return
    const name = prompt("Název snapshotu:")
    if (!name) return

    await saveSnapshot(user.uid, name, items)
    const updated = await loadSnapshots(user.uid)

    if (!updated || !Object.keys(updated).length) {
      alert("❌ Snapshot se nepodařilo uložit (Firebase / AdBlock).")
      return
    }

    setSnapshots(updated)
    setShowSnapshots(true)
  }

  const handleLoadSnapshot = (id) => {
    const snap = snapshots[id]
    if (!snap) return

    setItems(
      (snap.items || []).map((i, idx) => ({
        order: i.order ?? idx,
        ...i
      }))
    )

    setShowSnapshots(false)
    setSelectedSnapshot(null)
  }

  const handleDeleteSnapshot = async (id) => {
    if (!window.confirm(`Smazat snapshot "${snapshots[id].name}"?`)) return

    await updateDoc(doc(db, "users", user.uid), {
      [`snapshots.${id}`]: deleteField()
    })

    setSnapshots(await loadSnapshots(user.uid))
    setSelectedSnapshot(null)
  }

  /* ---------- HELPERS ---------- */
  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
    })

  /* ---------- AUTH ---------- */
  const login = async () =>
    signInWithPopup(auth, new GoogleAuthProvider())

  const logout = async () =>
    signOut(auth)

  if (loading) return <p className="loading">Načítání…</p>

  return (
    <div className="app">
      <Header user={user} onLogin={login} onSignOut={logout} />

      {user && (
        <main className="main">
          <div className="content">

            <div className="toolbar">
              <button onClick={addItem}>+ Přidat item</button>
              <button onClick={handleSaveSnapshot}>💾 Uložit snapshot</button>
              <button
                onClick={() => setShowSnapshots(s => !s)}
                disabled={!Object.keys(snapshots).length}
              >
                📂 Nahrát snapshot
              </button>
            </div>

            {showSnapshots && (
              <div className="snapshot-panel">
                <strong>Snapshoty</strong>

                <div className="snapshot-list">
                  {Object.entries(snapshots).map(([id, snap]) => (
                    <div
                      key={id}
                      className={
                        "snapshot-row" +
                        (selectedSnapshot === id ? " selected" : "")
                      }
                      onClick={() => setSelectedSnapshot(id)}
                    >
                      <span>{snap.name}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteSnapshot(id)
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>

                <div className="snapshot-actions">
                  <button
                    disabled={!selectedSnapshot}
                    onClick={() => handleLoadSnapshot(selectedSnapshot)}
                  >
                    Nahrát
                  </button>
                  <button onClick={() => setShowSnapshots(false)}>
                    Zavřít
                  </button>
                </div>
              </div>
            )}

            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sortedItems.map(i => i.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="list">
                  {sortedItems.map(item => (
                    <SortableItem key={item.id} item={item}>
                      {({ attributes, listeners }) => (
                        <div className="item">

                          <span
                            className="drag-handle"
                            {...attributes}
                            {...listeners}
                            title="Přetáhnout"
                          >
                            ⠿
                          </span>

                          <EditableNumber
                            number={item.number}
                            onChange={(n) => updateItemNumber(item.id, n)}
                          />

                          <label className="image">
                            <img src={item.image || defaultImg} alt="" />
                            <input
                              type="file"
                              hidden
                              accept="image/*"
                              onChange={e =>
                                e.target.files &&
                                updateItemImage(item.id, e.target.files[0])
                              }
                            />
                          </label>

                          <EditableText
                            text={item.text}
                            onChange={(t) => updateItemText(item.id, t)}
                          />

                          <button
                            className="item-delete"
                            onClick={() => deleteItem(item.id)}
                          >
                            🗑️
                          </button>

                        </div>
                      )}
                    </SortableItem>

                  ))}
                </div>
              </SortableContext>
            </DndContext>

          </div>
        </main>
      )}
    </div>
  )
}

/* ---------- SORTABLE ITEM ---------- */
function SortableItem({ item, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition
  } = useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  return (
    <div ref={setNodeRef} style={style}>
      {children({ attributes, listeners })}
    </div>
  )
}

/* ---------- INLINE EDITORS ---------- */
function EditableText({ text, onChange }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(text)

  return editing ? (
    <input
      autoFocus
      value={value}
      onBlur={() => {
        setEditing(false)
        onChange(value)
      }}
      onChange={e => setValue(e.target.value)}
    />
  ) : (
    <div onClick={() => setEditing(true)}>{text}</div>
  )
}

function EditableNumber({ number, onChange }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(number)

  return editing ? (
    <input
      type="number"
      className="number-input"
      autoFocus
      value={value}
      onBlur={() => {
        setEditing(false)
        onChange(value)
      }}
      onChange={e => setValue(e.target.value)}
    />
  ) : (
    <div
      className="number-display"
      onClick={() => setEditing(true)}
    >
      {number}
    </div>
  )
}


export default App
