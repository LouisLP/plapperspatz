import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.ts'
import '@fontsource-variable/dynapuff'
import '@fontsource-variable/fredoka'
import './styles/index.css'

createApp(App).use(router).mount('#app')
