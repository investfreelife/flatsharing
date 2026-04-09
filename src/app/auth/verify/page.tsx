import { redirect } from 'next/navigation'

// Permanent redirect — verify has moved to /verify
export default function OldVerifyPage() {
  redirect('/verify')
}
