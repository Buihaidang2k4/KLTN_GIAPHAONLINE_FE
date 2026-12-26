import { createApp } from 'vue'
import '@/shared/styles/global.css'
import App from './app/App.vue'
import { Toaster } from "vue-sonner";
import router from './app/router';
import { VueQueryPlugin } from '@tanstack/vue-query';
import 'vue-sonner/style.css'
import { queryClient } from '@/shared/lib/queryClient';
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { i18n } from '@/shared/i18n'
import { stackTable } from '@/shared/directives/stack-table'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(router);
app.use(i18n);
app.use(VueQueryPlugin, { queryClient: queryClient });
app.component("Toaster", Toaster);
app.use(pinia);
app.directive('stack-table', stackTable);
app.mount('#app')
