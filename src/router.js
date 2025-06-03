import { createRouter, createWebHistory } from 'vue-router'

const Home = () => import('./views/Home.vue')
const ChatBot = () => import('./views/ChatBot.vue')
const Login = () => import('./views/LoginView.vue')
const Register = () => import('./views/RegisterView.vue')
const ChatPDF = () => import('./views/ChatPDF.vue')

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/chatbot', name: 'ChatBot', component: ChatBot },
  { path: '/chatpdf', name: 'ChatPDF', component: ChatPDF },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router 