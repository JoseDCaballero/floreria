import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="pagina centro">
      <h1>Ese ramo se marchitó 🥀</h1>
      <p>No encontramos lo que buscabas.</p>
      <Link href="/" className="boton">Armar un ramo</Link>
    </div>
  );
}
