import { redirect } from 'next/navigation'

// Permanent redirect — login has moved to /login
export default function OldLoginPage() {
  redirect('/login')
}
