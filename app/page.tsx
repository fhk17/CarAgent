import styles from "./app.module.scss";
import { CarOpsChat } from "@/components/CarOpsChat";

export default function Index() {
  return (
    <section className={styles["main-container"]}>
      <CarOpsChat />
    </section>
  );
}
