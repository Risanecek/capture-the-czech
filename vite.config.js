import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/capture-the-czech/' //repo

  //Pro testovani
 /* server: {
    host: true,
    allowedHosts: [
      'throbbing-freefall-unmovable.ngrok-free.dev'
    ]
  }*/

})