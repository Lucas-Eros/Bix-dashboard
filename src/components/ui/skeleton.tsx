export { Bone } from "./skeleton.styles";

/** Announces, once per group of placeholders, that the content is loading. */
export function LoadingStatus({ label }: { label: string }) {
  return (
    <span role="status" className="visually-hidden">
      {label}
    </span>
  );
}
