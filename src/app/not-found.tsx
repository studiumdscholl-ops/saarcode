import Link from "next/link";

export default function NotFound() {
  return (
    <section className="intro">
      <h1>Seite nicht gefunden</h1>
      <p>
        Diesen Kurs oder dieses Kapitel gibt es (noch) nicht. <Link href="/">Zurück zu meinen Kursen</Link>
      </p>
    </section>
  );
}
