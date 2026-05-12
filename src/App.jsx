// 本代码由新疆幻城网安公益大模型API中转站提供API支持
// 访问地址：https://api.iamhc.cn/

import { useState, useEffect } from 'react'
import { loadNotes, addNote, updateNote, deleteNote } from './store.js'

const CATEGORIES = [
  { key: 'work', label: '工作记事', icon: '💼' },
  { key: 'life', label: '生活记事本', icon: '🏠' },
  { key: 'inspiration', label: '灵感记事本', icon: '💡' },
]

function formatTime(ts) {
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function App() {
  const [activeTab, setActiveTab] = useState('work')
  const [notes, setNotes] = useState(loadNotes())
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  // 当前分类的笔记，按更新时间倒序
  const currentNotes = [...notes[activeTab]].sort((a, b) => b.updatedAt - a.updatedAt)

  // 当切换 tab 时，退出编辑/新建状态
  useEffect(() => {
    setEditingId(null)
    setTitle('')
    setContent('')
  }, [activeTab])

  // 当笔记数据变化时，同步到 state（add/update/delete 返回新的 data）
  function refreshData(data) {
    setNotes({ ...data })
  }

  // 保存当前编辑
  function handleSave() {
    const trimmedTitle = title.trim()
    if (!trimmedTitle || !content.trim()) return
    let data
    if (editingId === 'new') {
      data = addNote(activeTab, trimmedTitle, content.trim())
    } else {
      data = updateNote(activeTab, editingId, trimmedTitle, content.trim())
    }
    refreshData(data)
    clearEditor()
  }

  // 进入新建
  function handleNew() {
    setEditingId('new')
    setTitle('')
    setContent('')
  }

  // 进入编辑
  function handleEdit(note) {
    setEditingId(note.id)
    setTitle(note.title)
    setContent(note.content)
  }

  // 删除
  function handleDelete(id) {
    const data = deleteNote(activeTab, id)
    refreshData(data)
    if (editingId === id) clearEditor()
  }

  function clearEditor() {
    setEditingId(null)
    setTitle('')
    setContent('')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm px-4 py-3 text-center">
        <h1 className="text-xl font-bold text-gray-800">我的笔记本</h1>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-4 py-4 gap-4">
        {/* Note List */}
        <div className="flex-1 space-y-3">
          {currentNotes.length === 0 && (
            <div className="text-center text-gray-400 mt-16">
              暂无笔记，点击下方按钮添加
            </div>
          )}
          {currentNotes.map((note) => (
            <div
              key={note.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
            >
              <h3 className="font-semibold text-gray-800 text-lg">{note.title}</h3>
              <p className="text-gray-500 text-sm mt-1 whitespace-pre-wrap line-clamp-3">
                {note.content}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400">
                  {formatTime(note.updatedAt)}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(note)}
                    className="text-sm text-blue-500 hover:text-blue-700 px-2 py-1"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="text-sm text-red-400 hover:text-red-600 px-2 py-1"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add Button */}
        {!editingId && (
          <button
            onClick={handleNew}
            className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            + 新建笔记
          </button>
        )}

        {/* Editor Panel */}
        {editingId && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
            <h2 className="font-semibold text-gray-700">
              {editingId === 'new' ? '新建笔记' : '编辑笔记'}
            </h2>
            <input
              type="text"
              placeholder="笔记标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <textarea
              placeholder="笔记内容..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
              >
                保存
              </button>
              <button
                onClick={clearEditor}
                className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-300 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200 flex">
        {CATEGORIES.map((cat) => {
          const isActive = activeTab === cat.key
          const count = notes[cat.key].length
          return (
            <button
              key={cat.key}
              onClick={() => setActiveTab(cat.key)}
              className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs transition-colors ${
                isActive
                  ? 'text-blue-500 border-t-2 border-blue-500 -mt-px'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <span className="text-lg">{cat.icon}</span>
              <span className="font-medium">{cat.label}</span>
              {count > 0 && (
                <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

/*
 * Copyright (c) 2026 新疆幻城网安科技有限责任公司
 * All rights reserved.
 * 官方网站：https://www.hcnsec.cn/
 */
