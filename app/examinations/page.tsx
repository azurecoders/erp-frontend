'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'

export default function ExaminationsPage() {
  const [exams, setExams] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [selected, setSelected] = useState<any>(null)
  const [detailModal, setDetailModal] = useState(false)
  const [form, setForm] = useState({ name: '', code: '', type: 'monthly', academicSession: '', startDate: '', endDate: '', description: '' })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [e, s, c] = await Promise.all([api.examinations.list(), api.sessions.list(), api.classes.list()])
      setExams(e)
      setSessions(s)
      setClasses(c)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', type: 'monthly', academicSession: '', startDate: '', endDate: '', description: '' })
    setModal(true)
  }

  const openEdit = (e: any) => {
    setEditing(e)
    setForm({
      name: e.name, code: e.code, type: e.type,
      academicSession: typeof e.academicSession === 'object' ? e.academicSession?._id || '' : e.academicSession || '',
      startDate: e.startDate?.split('T')[0] || '', endDate: e.endDate?.split('T')[0] || '',
      description: e.description || '',
    })
    setModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.academicSession) {
      t('Please select an academic session', 'error')
      return
    }
    try {
      if (editing) { await api.examinations.update(editing._id, form); t('Exam updated') }
      else { await api.examinations.create(form); t('Exam created') }
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const handlePublish = async (id: string) => {
    try { await api.examinations.publish(id); t('Exam published'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const handleDelete = async (e: any) => {
    if (!confirm(`Delete exam "${e.name}"?`)) return
    try { await api.examinations.delete(e._id); t('Exam deleted'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const viewDetail = (e: any) => {
    setSelected(e)
    setDetailModal(true)
  }

  const columns = [
    { key: 'name', header: 'Name', render: (e: any) => <span className="font-medium text-gray-900">{e.name}</span> },
    { key: 'code', header: 'Code' },
    { key: 'type', header: 'Type', render: (e: any) => <Badge variant="purple">{e.type}</Badge> },
    { key: 'academicSession', header: 'Session', render: (e: any) => e.academicSession?.name || '—' },
    { key: 'startDate', header: 'Start', render: (e: any) => new Date(e.startDate).toLocaleDateString() },
    { key: 'endDate', header: 'End', render: (e: any) => new Date(e.endDate).toLocaleDateString() },
    { key: 'status', header: 'Status', render: (e: any) => (
      <Badge variant={e.status === 'published' ? 'success' : e.status === 'completed' ? 'default' : e.status === 'cancelled' ? 'danger' : 'warning'}>{e.status}</Badge>
    )},
    { key: 'actions', header: '', render: (e: any) => (
      <div className="flex gap-1" onClick={(event) => event.stopPropagation()}>
        {e.status === 'draft' && <Button variant="ghost" size="sm" onClick={() => handlePublish(e._id)} title="Publish"><svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></Button>}
        <Button variant="ghost" size="sm" onClick={() => openEdit(e)}><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></Button>
        <Button variant="ghost" size="sm" onClick={() => handleDelete(e)}><svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader title="Examinations" subtitle="Manage exams and results" action={{ label: 'New Exam', onClick: openCreate }} />
      <Table columns={columns} data={exams} loading={loading} onRowClick={viewDetail} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Exam' : 'New Exam'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Exam Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Type" options={[
              { value: 'monthly', label: 'Monthly' }, { value: 'mid-term', label: 'Mid Term' },
              { value: 'final', label: 'Final' }, { value: 'practical', label: 'Practical' },
              { value: 'quiz', label: 'Quiz' }, { value: 'assignment', label: 'Assignment' },
            ]} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
            <Select label="Academic Session *" options={sessions.map((s: any) => ({ value: s._id, label: s.name }))} placeholder="Select session" value={form.academicSession} onChange={(e) => setForm({ ...form, academicSession: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
            <Input label="End Date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={detailModal} onClose={() => { setDetailModal(false); setSelected(null) }} title="Exam Details" size="lg">
        {selected && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">{selected.name}</h3>
              <Badge variant="purple">{selected.type}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Code</span><p className="text-gray-900">{selected.code}</p></div>
              <div><span className="text-gray-500">Session</span><p className="text-gray-900">{selected.academicSession?.name || '—'}</p></div>
              <div><span className="text-gray-500">Status</span><p className="text-gray-900">{selected.status}</p></div>
              <div><span className="text-gray-500">Start</span><p className="text-gray-900">{new Date(selected.startDate).toLocaleDateString()}</p></div>
              <div><span className="text-gray-500">End</span><p className="text-gray-900">{new Date(selected.endDate).toLocaleDateString()}</p></div>
            </div>
            {selected.description && <p className="text-sm text-gray-600">{selected.description}</p>}
          </div>
        )}
      </Modal>

      <Toast message={toast.message} type={toast.type} show={toast.show} />
    </div>
  )
}
