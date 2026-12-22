import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap section">
      <h1>404</h1>
      <p>We couldn’t find this page.</p>
      <Link href="/">Back to Home</Link>
    </div>
  );
}
