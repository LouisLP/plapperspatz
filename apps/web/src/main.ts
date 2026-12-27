import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router.ts'
import '@fontsource-variable/nunito'
import './styles/index.css'

createApp(App).use(router).mount('#app')
