'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'
import { CalendarClock, CheckCircle, Archive, Play, XCircle } from 'lucide-react'

export default function AcademicSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<any>({})
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', code: '', startDate: '', endDate: '', description: '', admissionStartDate: '', admissionEndDate: '' })

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [sessionData, statsData] = await Promise.all([
        api.sessions.list(),
        api.sessions.stats(),
      ])
      setSessions(sessionData)
      setStats(statsData)
    } catch (err: any) {
      showToast(err.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', startDate: '', endDate: '', description: '', admissionStartDate: '', admissionEndDate: '' })
    setModal(true)
  }

  const openEdit = (session: any) => {
    setEditing(session)
    setForm({
      name: session.name,
      code: session.code,
      startDate: session.startDate?.split('T')[0] || '',
      endDate: session.endDate?.split('T')[0] || '',
      description: session.description || '',
      admissionStartDate: session.admissionStartDate?.split('T')[0] || '',
      admissionEndDate: session.admissionEndDate?.split('T')[0] || '',
    })
    setModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing) {
        await api.sessions.update(editing._id, form)
        showToast('Session updated successfully')
      } else {
        await api.sessions.create(form)
        showToast('Session created successfully')
      }
      setModal(false)
      fetchData()
    } catch (err: any) {
      showToast(err.message, 'error')
    }
  }

  const handleDelete = async (session: any) => {
    if (!confirm(`Delete session "${session.name}"?`)) return
    try {
      await api.sessions.delete(session._id)
      showToast('Session deleted')
      fetchData()
    } catch (err: any) {
      showToast(err.message, 'error')
    }
  }

  const handleSetCurrent = async (id: string) => {
    try {
      await api.sessions.setCurrent(id)
      showToast('Current session updated')
      fetchData()
    } catch (err: any) {
      showToast(err.message, 'error')
    }
  }

  const handleAction = async (id: string, action: string) => {
    try {
      if (action === 'complete') await api.sessions.complete(id)
      else if (action === 'archive') await api.sessions.archive(id)
      showToast(`Session ${action}ed`)
      fetchData()
    } catch (err: any) {
      showToast(err.message, 'error')
    }
  }

  const statusBadge = (status: string) => {
    const map: Record<string, { variant: 'success' | 'warning' | 'info' | 'default'; label: string }> = {
      active: { variant: 'success', label: 'Active' },
      upcoming: { variant: 'info', label: 'Upcoming' },
      completed: { variant: 'default', label: 'Completed' },
      archived: { variant: 'warning', label: 'Archived' },
    }
    const s = map[status] || { variant: 'default' as const, label: status }
    return <Badge variant={s.variant}>{s.label}</Badge>
  }

  const columns = [
    { key: 'name', header: 'Name', render: (s: any) => (
      <div>
        <span className="font-medium text-gray-900">{s.name}</span>
        {s.isCurrent && <span className="ml-2 inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20">Current</span>}
      </div>
    )},
    { key: 'code', header: 'Code' },
    { key: 'startDate', header: 'Start Date', render: (s: any) => new Date(s.startDate).toLocaleDateString() },
    { key: 'endDate', header: 'End Date', render: (s: any) => new Date(s.endDate).toLocaleDateString() },
    { key: 'status', header: 'Status', render: (s: any) => statusBadge(s.status) },
    { key: 'actions', header: 'Actions', render: (s: any) => (
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        {!s.isCurrent && s.status !== 'completed' && s.status !== 'archived' && (
          <Button variant="ghost" size="sm" onClick={() => handleSetCurrent(s._id)} title="Set as Current">
            <Play className="h-4 w-4 text-emerald-600" />
          </Button>
        )}
        {s.status === 'active' && (
          <Button variant="ghost" size="sm" onClick={() => handleAction(s._id, 'complete')} title="Complete">
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </Button>
        )}
        {(s.status === 'active' || s.status === 'completed') && (
          <Button variant="ghost" size="sm" onClick={() => handleAction(s._id, 'archive')} title="Archive">
            <Archive className="h-4 w-4 text-amber-600" />
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={() => openEdit(s)} title="Edit">
          <svg className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
        </Button>
        {!s.isCurrent && (
          <Button variant="ghost" size="sm" onClick={() => handleDelete(s)} title="Delete">
            <XCircle className="h-4 w-4 text-red-600" />
          </Button>
        )}
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader
        title="Academic Sessions"
        subtitle="Manage academic years and terms"
        action={{ label: 'New Session', onClick: openCreate }}
      />

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <Card className="text-center">
          <p className="text-3xl font-bold text-indigo-600">{stats.total || 0}</p>
          <p className="mt-1 text-sm text-gray-500">Total Sessions</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-emerald-600">{stats.active || 0}</p>
          <p className="mt-1 text-sm text-gray-500">Active</p>
        </Card>
        <Card className="text-center">
          <p className="text-3xl font-bold text-amber-600">{stats.upcoming || 0}</p>
          <p className="mt-1 text-sm text-gray-500">Upcoming</p>
        </Card>
      </div>

      <Table columns={columns} data={sessions} loading={loading} onRowClick={openEdit} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Session' : 'New Session'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Session Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. 2025-2026" />
            <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="e.g. 2025-26" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            <Input label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Admission Start Date" type="date" value={form.admissionStartDate} onChange={(e) => setForm({ ...form, admissionStartDate: e.target.value })} />
            <Input label="Admission End Date" type="date" value={form.admissionEndDate} onChange={(e) => setForm({ ...form, admissionEndDate: e.target.value })} />
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional description" />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
