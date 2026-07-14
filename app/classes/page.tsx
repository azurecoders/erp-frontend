'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', code: '', description: '', academicSession: '', classTeacher: '', capacity: '40' })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [c, te, se] = await Promise.all([api.classes.list(), api.teachers.list(), api.sessions.list()])
      setClasses(c)
      setTeachers(te)
      setSessions(se)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', description: '', academicSession: '', classTeacher: '', capacity: '40' })
    setModal(true)
  }

  const openEdit = (c: any) => {
    setEditing(c)
    setForm({
      name: c.name, code: c.code, description: c.description || '',
      academicSession: typeof c.academicSession === 'object' ? c.academicSession?._id || '' : c.academicSession || '',
      classTeacher: typeof c.classTeacher === 'object' ? c.classTeacher?._id || '' : c.classTeacher || '',
      capacity: String(c.capacity)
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
      const payload: any = { ...form, capacity: Number(form.capacity) }
      if (!payload.classTeacher) delete payload.classTeacher
      if (editing) { await api.classes.update(editing._id, payload); t('Class updated') }
      else { await api.classes.create(payload); t('Class created') }
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const handleDelete = async (c: any) => {
    if (!confirm(`Delete class "${c.name}"?`)) return
    try { await api.classes.delete(c._id); t('Class deleted'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const columns = [
    { key: 'name', header: 'Name', render: (c: any) => <span className="font-medium text-gray-900">{c.name}</span> },
    { key: 'code', header: 'Code' },
    { key: 'classTeacher', header: 'Class Teacher', render: (c: any) => {
      const t = c.classTeacher
      return t ? `${t.personalInfo?.firstName || ''} ${t.personalInfo?.lastName || ''}`.trim() || '—' : '—'
    }},
    { key: 'academicSession', header: 'Session', render: (c: any) => c.academicSession?.name || '—' },
    { key: 'capacity', header: 'Capacity', render: (c: any) => `${c.capacity || 40} students` },
    { key: 'status', header: 'Status', render: (c: any) => <Badge variant={c.status === 'active' ? 'success' : 'default'}>{c.status}</Badge> },
    { key: 'actions', header: 'Actions', render: (c: any) => (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="sm" onClick={() => openEdit(c)} title="Edit">
          <svg className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => handleDelete(c)} title="Delete">
          <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader title="Classes" subtitle="Manage classes and sections" action={{ label: 'New Class', onClick: openCreate }} />
      <Table columns={columns} data={classes} loading={loading} onRowClick={openEdit} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Class' : 'New Class'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Class Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Grade 10" />
            <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="e.g. G10" />
          </div>
          <Select label="Academic Session *" options={sessions.map((s: any) => ({ value: s._id, label: s.name }))} placeholder="Select session" value={form.academicSession} onChange={(e) => setForm({ ...form, academicSession: e.target.value })} required />
          <Select label="Class Teacher" options={teachers.map((t: any) => ({ value: t._id, label: `${t.personalInfo?.firstName || ''} ${t.personalInfo?.lastName || ''}`.trim() || t.employeeId }))} placeholder="Select teacher" value={form.classTeacher} onChange={(e) => setForm({ ...form, classTeacher: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Capacity" type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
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
