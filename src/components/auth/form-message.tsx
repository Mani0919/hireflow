export default function FormMessage({
  type,
  children,
}: {
  type: "error" | "success";
  children: string;
}) {
  return <div className={`auth-message auth-message-${type}`}>{children}</div>;
}
