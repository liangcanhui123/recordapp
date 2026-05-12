// 本代码由新疆幻城网安公益大模型API中转站提供API支持
// 访问地址：https://api.iamhc.cn/

const STORAGE_KEY = 'notebook-app-data'

const DEFAULT_DATA = {
  work: [],
  life: [],
  inspiration: [],
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

export function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_DATA
    return JSON.parse(raw)
  } catch {
    return DEFAULT_DATA
  }
}

export function saveNotes(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function addNote(category, title, content) {
  const data = loadNotes()
  const note = {
    id: generateId(),
    title,
    content,
    updatedAt: Date.now(),
  }
  data[category].push(note)
  saveNotes(data)
  return data
}

export function updateNote(category, id, title, content) {
  const data = loadNotes()
  const idx = data[category].findIndex((n) => n.id === id)
  if (idx === -1) return data
  data[category][idx] = { ...data[category][idx], title, content, updatedAt: Date.now() }
  saveNotes(data)
  return data
}

export function deleteNote(category, id) {
  const data = loadNotes()
  data[category] = data[category].filter((n) => n.id !== id)
  saveNotes(data)
  return data
}

export { DEFAULT_DATA }

/*
 * Copyright (c) 2026 新疆幻城网安科技有限责任公司
 * All rights reserved.
 * 官方网站：https://www.hcnsec.cn/
 */
