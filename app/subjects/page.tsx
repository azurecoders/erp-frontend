'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast } from '@/components/ui'
import { BookOpen } from 'lucide-react'

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', code: '', shortName: '', description: '', type: 'compulsory', creditHours: '3', passingMarks: '40', totalMarks: '100', department: '' })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [s, d] = await Promise.all([api.subjects.list(), api.departments.list()])
      setSubjects(s)
      setDepartments(d)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', code: '', shortName: '', description: '', type: 'compulsory', creditHours: '3', passingMarks: '40', totalMarks: '100', department: '' })
    setModal(true)
  }

  const openEdit = (s: any) => {
    setEditing(s)
    setForm({
      name: s.name, code: s.code, shortName: s.shortName || '', description: s.description || '',
      type: s.type, creditHours: String(s.creditHours), passingMarks: String(s.passingMarks),
      totalMarks: String(s.totalMarks), department: typeof s.department === 'object' && s.department ? s.department._id : s.department || ''
    })
    setModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { ...form, creditHours: Number(form.creditHours), passingMarks: Number(form.passingMarks), totalMarks: Number(form.totalMarks) }
      if (editing) { await api.subjects.update(editing._id, payload); t('Subject updated') }
      else { await api.subjects.create(payload); t('Subject created') }
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const handleDelete = async (s: any) => {
    if (!confirm(`Delete subject "${s.name}"?`)) return
    try { await api.subjects.delete(s._id); t('Subject deleted'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  const columns = [
    { key: 'name', header: 'Name', render: (s: any) => (
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50"><BookOpen className="h-4 w-4 text-amber-600" /></div>
        <div><span className="font-medium text-gray-900">{s.name}</span>{s.shortName && <span className="ml-2 text-xs text-gray-400">({s.shortName})</span>}</div>
      </div>
    )},
    { key: 'code', header: 'Code' },
    { key: 'department', header: 'Department', render: (s: any) => s.department?.name || '—' },
    { key: 'type', header: 'Type', render: (s: any) => <Badge variant={s.type === 'compulsory' ? 'info' : 'purple'}>{s.type}</Badge> },
    { key: 'creditHours', header: 'Credit Hrs' },
    { key: 'status', header: 'Status', render: (s: any) => <Badge variant={s.status === 'active' ? 'success' : 'default'}>{s.status}</Badge> },
    { key: 'actions', header: '', render: (s: any) => (
      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button variant="ghost" size="sm" onClick={() => openEdit(s)}><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></Button>
        <Button variant="ghost" size="sm" onClick={() => handleDelete(s)}><svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></Button>
      </div>
    )},
  ]

  return (
    <div>
      <PageHeader title="Subjects" subtitle="Manage subjects offered" action={{ label: 'New Subject', onClick: openCreate }} />
      <Table columns={columns} data={subjects} loading={loading} onRowClick={openEdit} />

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Subject' : 'New Subject'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Subject Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Short Name" value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} />
            <Select label="Type" options={[{ value: 'compulsory', label: 'Compulsory' }, { value: 'elective', label: 'Elective' }]} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
          </div>
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Credit Hours" type="number" value={form.creditHours} onChange={(e) => setForm({ ...form, creditHours: e.target.value })} />
            <Input label="Passing Marks" type="number" value={form.passingMarks} onChange={(e) => setForm({ ...form, passingMarks: e.target.value })} />
            <Input label="Total Marks" type="number" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} />
          </div>
          <Select label="Department" options={departments.map((d: any) => ({ value: d._id, label: d.name }))} placeholder="Select department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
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
