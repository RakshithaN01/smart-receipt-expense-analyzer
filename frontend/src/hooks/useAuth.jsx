import { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'

const AuthCtx = createContext(null)
const API = import.meta.env.VITE_API_BASE

export function useAuth(){
  return useContext(AuthCtx)
}

export function AuthProvider({children}){
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null)

  useEffect(()=>{
    axios.defaults.baseURL = API
    axios.defaults.headers.common['Authorization'] = token ? `Bearer ${token}` : ''
  },[token])

  const login = async (email, password)=>{
    const { data } = await axios.post('/login', { email, password })
    setToken(data.token); localStorage.setItem('token', data.token)
    setUser(data.user); localStorage.setItem('user', JSON.stringify(data.user))
  }
  const register = async (name, email, password)=>{
    const { data } = await axios.post('/register', { name, email, password })
    setToken(data.token); localStorage.setItem('token', data.token)
    setUser(data.user); localStorage.setItem('user', JSON.stringify(data.user))
  }
  const logout = ()=>{
    setToken(''); setUser(null)
    localStorage.removeItem('token'); localStorage.removeItem('user')
  }

  return <AuthCtx.Provider value={{ token, user, login, register, logout }}>{children}</AuthCtx.Provider>
}
