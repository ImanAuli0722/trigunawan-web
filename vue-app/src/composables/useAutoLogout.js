import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

export function useAutoLogout() {
  const router = useRouter()

  let logoutTimer = null
  let lastActivityUpdate = 0

  const autoLogoutTime = 5 * 60 * 1000 // 20 menit
  const activityUpdateInterval = 60 * 1000 // update activity maksimal 1 menit sekali

  const logoutUser = async () => {
    try {
      await api.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout otomatis gagal:', error)
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      router.push('/login')
    }
  }

  const updateActivity = async () => {
    const now = Date.now()

    if (now - lastActivityUpdate < activityUpdateInterval) {
      return
    }

    lastActivityUpdate = now

    try {
      await api.post('/api/auth/activity')
    } catch (error) {
      console.error('Gagal update aktivitas:', error)
    }
  }

  const resetLogoutTimer = () => {
    clearTimeout(logoutTimer)

    updateActivity()

    logoutTimer = setTimeout(() => {
      logoutUser()
    }, autoLogoutTime)
  }

  const events = [
    'mousemove',
    'keydown',
    'click',
    'scroll',
    'touchstart'
  ]

  onMounted(() => {
    events.forEach((event) => {
      window.addEventListener(event, resetLogoutTimer)
    })

    resetLogoutTimer()
  })

  onUnmounted(() => {
    clearTimeout(logoutTimer)

    events.forEach((event) => {
      window.removeEventListener(event, resetLogoutTimer)
    })
  })
}