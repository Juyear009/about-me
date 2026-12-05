import styles from "./layout.module.css";

export default function AfkLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className={styles.afk}>{children}</div>;
}
