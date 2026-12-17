import Link from 'next/link'
import './legal.css'
/** Exact error-page copy from the owner's previous website. */
export default function NotFound(){
  return <div className="legal-document"><p>404</p><h1>Page Dissolved</h1>
    <p>The path you are trying to follow has ended.<br/>Please return to the beginning.</p>
    <Link href="/">Back to Home</Link>
  </div>
}
