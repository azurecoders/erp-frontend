'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [stats, setStats] = useState<any>({})

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [a, s] = await Promise.all([api.assignments.list(), api.assignments.stats()])
      setAssignments(a)
      setStats(s)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleClose = async (id: string) => {
    try { await api.assignments.close(id); t('Assignment closed'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const handleDelete = async (a: any) => {
    if (!confirm(`Delete assignment "${a.title}"?`)) return
    try { await api.assignments.delete(a._id); t('Assignment deleted'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const columns = [
    { key: 'title', header: 'Title', render: (a: any) => (
      <div><span className="font-medium text-gray-900">{a.title}</span>
        <p className="text-xs text-gray-400">{a.type}</p>
      </div>
    )},
    { key: 'class', header: 'Class', render: (a: any) => a.class?.name || '—' },
    { key: 'subject', header: 'Subject', render: (a: any) => a.subject?.name || '—' },
    { key: 'teacher', header: 'Teacher', render: (a: any) => a.teacher?.personalInfo ? `${a.teacher.personalInfo.firstName} ${a.teacher.personalInfo.lastName}` : '—' },
    { key: 'dueDate', header: 'Due Date', render: (a: any) => new Date(a.dueDate).toLocaleDateString() },
    { key: 'status', header: 'Status', render: (a: any) => (
      <Badge variant={a.status === 'published' ? 'success' : a.status === 'closed' ? 'default' : 'warning'}>{a.status}</Badge>
    )},
    { key: 'actions', header: '', render: (a: any) => (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        {a.status === 'published' && <Button variant="ghost" size="sm" onClick={() => handleClose(a._id)} title="Close"><svg className="h-4 w-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></Button>}
        <Button variant="ghost" size="sm" onClick={() => handleDelete(a)}><svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader title="Assignments" subtitle="View all assignments and submissions" />

      <div className="grid gap-4 sm:grid-cols-4 mb-8">
        <Card className="text-center"><p className="text-3xl font-bold text-indigo-600">{stats.total || 0}</p><p className="mt-1 text-sm text-gray-500">Total</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-emerald-600">{stats.published || 0}</p><p className="mt-1 text-sm text-gray-500">Published</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-gray-600">{stats.closed || 0}</p><p className="mt-1 text-sm text-gray-500">Closed</p></Card>
        <Card className="text-center"><p className="text-3xl font-bold text-amber-600">{stats.homework || 0}</p><p className="mt-1 text-sm text-gray-500">Homework</p></Card>
      </div>

      <Table columns={columns} data={assignments} loading={loading} />

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
