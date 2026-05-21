import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import './styles/globals.css';

const app = createApp(App);

app.use(createPinia());

const rootElement = document.getElementById('app');
if (rootElement == null) {
  throw new Error('Root element #app not found in DOM');
}

app.mount(rootElement);
