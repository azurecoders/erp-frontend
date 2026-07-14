'use client'

import { useEffect, useState } from 'react'
import { StatCard } from '@/components/ui'
import {
  CalendarClock, School, Building2, BookOpen, Users, GraduationCap,
  FileCheck, ClipboardList, BookCheck, PiggyBank, Clock, Activity
} from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAllStats() {
      try {
        const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '')
        const endpoints = [
          'academic-sessions/stats',
          'classes/stats',
          'departments/stats',
          'subjects/stats',
          'teachers/stats',
          'students/stats',
          'examinations/stats',
          'fees/stats',
        ]
        const results = await Promise.allSettled(
          endpoints.map((e) => fetch(`${base}/${e}`).then((r) => r.json()))
        )
        const names = ['sessions', 'classes', 'departments', 'subjects', 'teachers', 'students', 'exams', 'fees']
        const data: any = {}
        results.forEach((res, i) => {
          if (res.status === 'fulfilled') data[names[i]] = res.value
          else data[names[i]] = {}
        })
        setStats(data)
      } catch (err) {
        console.error('Failed to fetch stats', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAllStats()
  }, [])

  const cards = [
    { title: 'Academic Sessions', value: stats.sessions?.total ?? '—', icon: <CalendarClock className="h-6 w-6" />, color: 'indigo', link: '/academic-sessions' },
    { title: 'Active Sessions', value: stats.sessions?.active ?? '—', icon: <Activity className="h-6 w-6" />, color: 'emerald', link: '/academic-sessions' },
    { title: 'Classes', value: stats.classes?.totalClasses ?? '—', icon: <School className="h-6 w-6" />, color: 'blue', link: '/classes' },
    { title: 'Active Classes', value: stats.classes?.activeClasses ?? '—', icon: <School className="h-6 w-6" />, color: 'cyan', link: '/classes' },
    { title: 'Departments', value: stats.departments?.total ?? '—', icon: <Building2 className="h-6 w-6" />, color: 'purple', link: '/departments' },
    { title: 'Subjects', value: stats.subjects?.total ?? '—', icon: <BookOpen className="h-6 w-6" />, color: 'amber', link: '/subjects' },
    { title: 'Teachers', value: stats.teachers?.total ?? '—', icon: <Users className="h-6 w-6" />, color: 'rose', link: '/teachers' },
    { title: 'Students', value: stats.students?.total ?? '—', icon: <GraduationCap className="h-6 w-6" />, color: 'emerald', link: '/students' },
    { title: 'Exams', value: stats.exams?.total ?? '—', icon: <FileCheck className="h-6 w-6" />, color: 'indigo', link: '/examinations' },
    { title: 'Invoices', value: stats.fees?.totalInvoices ?? '—', icon: <PiggyBank className="h-6 w-6" />, color: 'blue', link: '/fees' },
    { title: 'Revenue', value: stats.fees?.revenue ? `PKR ${(stats.fees.revenue).toLocaleString()}` : '—', icon: <PiggyBank className="h-6 w-6" />, color: 'emerald', link: '/fees' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Overview of your educational institution</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <svg className="animate-spin h-8 w-8 text-indigo-500" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((card) => (
            <a key={card.title} href={card.link}>
              <StatCard title={card.title} value={card.value} icon={card.icon} color={card.color} />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
