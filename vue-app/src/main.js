import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import AOS from 'aos'
import 'aos/dist/aos.css'
import router from './router'
import '@fortawesome/fontawesome-free/css/all.min.css'

AOS.init({
    duration: 900,
    once: true,
    offset: 80
  })

createApp(App)
  .use(router)
  .mount('#app')
 