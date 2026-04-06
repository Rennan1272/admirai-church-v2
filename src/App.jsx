import { useState } from 'react'
import LoginScreen    from './components/LoginScreen.jsx'
import TopBar         from './components/TopBar.jsx'
import BottomNav      from './components/BottomNav.jsx'
import FeedTab        from './tabs/FeedTab.jsx'
import CalendarTab    from './tabs/CalendarTab.jsx'
import FundraisingTab from './tabs/FundraisingTab.jsx'
import CanteenTab     from './tabs/CanteenTab.jsx'
import ScheduleTab    from './tabs/ScheduleTab.jsx'
import AdminTab       from './tabs/AdminTab.jsx'
import ProfileTab     from './tabs/ProfileTab.jsx'
import NotificationsPanel from './components/NotificationsPanel.jsx'
import {
  INITIAL_USERS,
  INITIAL_POSTS,
  INITIAL_FUNDRAISING,
  INITIAL_SCHEDULES,
  INITIAL_CANTEEN_ITEMS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_PIX,
} from './data/initialData.js'
import { hasScheduleAccess, isBirthdayToday } from './utils/helpers.js'
import s from './App.module.css'

export default function App() {
  const [users, setUsers]                 = useState(INITIAL_USERS)
  const [user, setUser]                   = useState(null)
  const [tab, setTab]                     = useState('feed')
  const [posts, setPosts]                 = useState(INITIAL_POSTS)
  const [fundraising, setFundraising]     = useState(INITIAL_FUNDRAISING)
  const [schedules, setSchedules]         = useState(INITIAL_SCHEDULES)
  const [canteenItems, setCanteenItems]   = useState(INITIAL_CANTEEN_ITEMS)
  const [calendarEvents, setCalendarEvents] = useState(INITIAL_CALENDAR_EVENTS)
  const [pix, setPix]                     = useState(INITIAL_PIX)
  const [showNotifications, setShowNotifications] = useState(false)

  // Build notifications for current user
  const buildNotifications = (u) => {
    const notifs = []
    if (!u) return notifs
    // Birthday notifications for pastor
    if (u.role === 'pastor') {
      users.forEach(member => {
        if (isBirthdayToday(member.birthDate)) {
          notifs.push({ id: `bd-${member.id}`, icon: '🎂', text: `Hoje é aniversário de ${member.name}!`, time: 'hoje' })
        }
      })
    }
    // Schedule notifications
    const today = new Date().toISOString().split('T')[0]
    const schedMap = { musico: 'musicos', obreiro: 'obreiros', educadora: 'educadoras', circulo_oracao: 'circulo' }
    const key = schedMap[u.role]
    if (key) {
      const myEntries = (schedules[key] || []).filter(e => e.name === u.name && e.dates?.includes(today))
      if (myEntries.length > 0) notifs.push({ id: 'sched-today', icon: '📋', text: 'Você está escalado hoje!', time: 'hoje' })
    }
    // Canteen notifications
    canteenItems.forEach(item => {
      const diff = Math.ceil((new Date(item.date) - new Date()) / (1000 * 60 * 60 * 24))
      if (diff >= 0 && diff <= 3) {
        notifs.push({ id: `cant-${item.id}`, icon: '🍽️', text: `Cantina "${item.name}" em ${diff === 0 ? 'hoje' : `${diff} dias`}!`, time: `${diff}d` })
      }
    })
    return notifs
  }

  const handleLogin = (u) => {
    // Fix: always find the latest user object from users state (for newly registered users)
    const freshUser = users.find(x => x.username === u.username) || u
    setUser(freshUser)
    setTab('feed')
  }

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser)
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u))
  }

  if (!user) return <LoginScreen users={users} onLogin={handleLogin} />

  const notifications = buildNotifications(user)

  return (
    <div className={s.app}>
      <TopBar
        user={user}
        onLogout={() => setUser(null)}
        notifCount={notifications.length}
        onBell={() => setShowNotifications(true)}
        onProfile={() => setTab('profile')}
      />

      {showNotifications && (
        <NotificationsPanel
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
        />
      )}

      <main className={s.main}>
        {tab === 'feed'        && <FeedTab user={user} posts={posts} setPosts={setPosts} />}
        {tab === 'calendar'    && (
          <CalendarTab
            events={calendarEvents}
            setEvents={setCalendarEvents}
            user={user}
          />
        )}
        {tab === 'fundraising' && (
          <FundraisingTab
            user={user}
            fundraising={fundraising}
            setFundraising={setFundraising}
            pix={pix}
            setPix={setPix}
          />
        )}
        {tab === 'canteen'     && (
          <CanteenTab
            user={user}
            canteenItems={canteenItems}
            setCanteenItems={setCanteenItems}
          />
        )}
        {tab === 'schedule'    && hasScheduleAccess(user.role) && (
          <ScheduleTab
            user={user}
            users={users}
            schedules={schedules}
            setSchedules={setSchedules}
          />
        )}
        {tab === 'admin'       && user.role === 'pastor' && (
          <AdminTab users={users} setUsers={setUsers} />
        )}
        {tab === 'profile'     && (
          <ProfileTab user={user} onUpdateUser={handleUpdateUser} onBack={() => setTab('feed')} />
        )}
      </main>

      <BottomNav tab={tab} setTab={setTab} user={user} />
    </div>
  )
}
