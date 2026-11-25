import styles from "./BadgeEstado.module.css";

// Componente reutilizable con CSS Modules (Sesion 11)
export default function BadgeEstado({ stock }) {
  const nivel =
    stock <= 0 ? "agotado" : stock <= 10 ? "bajo" : "disponible";
  const texto =
    stock <= 0 ? "Agotado" : stock <= 10 ? `Ultimas ${stock} uds.` : "En stock";

  return (
    <span className={`${styles.badge} ${styles[nivel]}`}>
      <span className={styles.dot} />
      {texto}
    </span>
  );
}
