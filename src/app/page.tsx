import Juego from "@/components/Juego";

export default function Inicio() {
  return (
    <>
      <div className="intro">
        <h1>Arma tu ramo</h1>
        <p>Elige flores, arrástralas, cambia el papel y el listón. Antes de guardarlo, califícalo de 1 a 5 estrellas.</p>
      </div>
      <Juego />
    </>
  );
}
