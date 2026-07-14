'use client'

import { useEffect, useState, useCallback } from 'react'
import { api } from '@/lib/api'
import PageHeader from '@/components/PageHeader'
import { Table, Button, Input, Select, Badge, Modal, Toast, Card } from '@/components/ui'
import { Clock } from 'lucide-react'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function TimetablePage() {
  const [timetables, setTimetables] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [subjects, setSubjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState<{ show: boolean; message: string; type: 'success' | 'error' | 'info' }>({ show: false, message: '', type: 'success' })
  const [editing, setEditing] = useState<any>(null)
  const [filterClass, setFilterClass] = useState('')
  const [groupedByDay, setGroupedByDay] = useState<Record<string, any[]>>({})
  const [sessions, setSessions] = useState<any[]>([])
  const [form, setForm] = useState({ class: '', subject: '', teacher: '', day: 'Monday', startTime: '', endTime: '', room: '', academicSession: '' })

  const t = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, message: msg, type })
    setTimeout(() => setToast((p) => ({ ...p, show: false })), 3000)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = filterClass ? `?classId=${filterClass}` : ''
      const [tt, c, te, su, se] = await Promise.all([
        api.timetables.list(params),
        api.classes.list(),
        api.teachers.list(),
        api.subjects.list(),
        api.sessions.list(),
      ])
      setTimetables(tt)
      setClasses(c)
      setTeachers(te)
      setSubjects(su)
      setSessions(se)

      const grouped: Record<string, any[]> = {}
      DAYS.forEach((day) => { grouped[day] = [] })
      tt.forEach((entry: any) => {
        if (grouped[entry.day]) grouped[entry.day].push(entry)
      })
      DAYS.forEach((day) => {
        grouped[day].sort((a: any, b: any) => (a.startTime || '').localeCompare(b.startTime || ''))
      })
      setGroupedByDay(grouped)
    } catch (err: any) { t(err.message, 'error') }
    finally { setLoading(false) }
  }, [filterClass])

  useEffect(() => { fetchData() }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setForm({ class: '', subject: '', teacher: '', day: 'Monday', startTime: '', endTime: '', room: '', academicSession: '' })
    setModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editing) { await api.timetables.update(editing._id, form); t('Entry updated') }
      else { await api.timetables.create(form); t('Entry created') }
      setModal(false); fetchData()
    } catch (err: any) { t(err.message, 'error') }
  }

  const handleDelete = async (entry: any) => {
    if (!confirm('Delete this timetable entry?')) return
    try { await api.timetables.delete(entry._id); t('Entry deleted'); fetchData() }
    catch (err: any) { t(err.message, 'error') }
  }

  return (
    <div>
      <PageHeader title="Timetable" subtitle="Manage class schedules" action={{ label: 'Add Entry', onClick: openCreate }} />

      <div className="mb-6 w-64">
        <Select
          label="Filter by Class"
          options={classes.map((c: any) => ({ value: c._id, label: c.name }))}
          placeholder="All classes"
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="animate-spin h-8 w-8 text-indigo-500" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {DAYS.map((day) => {
            const entries = groupedByDay[day] || []
            return (
              <Card key={day} className="p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-3">
                  <h3 className="text-sm font-semibold text-white">{day}</h3>
                  <p className="text-xs text-indigo-200">{entries.length} periods</p>
                </div>
                <div className="divide-y divide-gray-100">
                  {entries.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-gray-400 text-center">No classes</p>
                  ) : (
                    entries.map((entry: any) => (
                      <div key={entry._id} className="px-4 py-3 hover:bg-gray-50 transition-colors group">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{entry.subject?.name || '—'}</p>
                            <p className="text-xs text-gray-500">{entry.teacher?.personalInfo?.firstName} {entry.teacher?.personalInfo?.lastName}</p>
                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                              <Clock className="h-3 w-3" />
                              <span>{entry.startTime} - {entry.endTime}</span>
                            </div>
                            {entry.room && <p className="text-xs text-gray-400 mt-0.5">Room: {entry.room}</p>}
                          </div>
                          <button onClick={() => handleDelete(entry)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded">
                            <svg className="h-3.5 w-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Entry' : 'Add Timetable Entry'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Class" options={classes.map((c: any) => ({ value: c._id, label: c.name }))} placeholder="Select class" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} required />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Subject" options={subjects.map((s: any) => ({ value: s._id, label: s.name }))} placeholder="Select subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            <Select label="Teacher" options={teachers.map((t: any) => ({ value: t._id, label: `${t.personalInfo?.firstName || ''} ${t.personalInfo?.lastName || ''}` }))} placeholder="Select teacher" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} required />
          </div>
          <Select label="Day" options={DAYS.map((d) => ({ value: d, label: d }))} value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} required />
            <Input label="End Time" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} required />
          </div>
          <Select label="Academic Session" options={sessions.map((s: any) => ({ value: s._id, label: s.name }))} placeholder="Select session" value={form.academicSession} onChange={(e) => setForm({ ...form, academicSession: e.target.value })} />
          <Input label="Room" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. Room 201" />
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
