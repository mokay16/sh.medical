import { redirect } from 'next/navigation'

/** Option 3 is now the home page; links shared during the review still work. */
export default function HomeOption3() {
  redirect('/')
}
