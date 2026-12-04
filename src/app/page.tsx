import Juego from "@/components/Juego";

export default function Inicio() {
  return (
    <>
      <div className="intro">
        <h1>Arma tu ramo</h1>
        <p>Elige flores, arrástralas, cambia el papel y el listón. Guarda tu ramo o atiende pedidos de clientes y gana estrellas.</p>
      </div>
      <Juego />
    </>
  );
}
