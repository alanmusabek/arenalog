import { useId } from "react";

// One labelled form field with its error message. Used by every form in the app.
// as="input" | "select" | "textarea"; all other props go to the element itself.
export default function FormField({ label, error, hint, as: Element = "input", children, ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <Element id={id} aria-invalid={Boolean(error)} aria-describedby={error || hint ? messageId : undefined} {...props}>
        {children}
      </Element>
      {(error || hint) && (
        <small id={messageId} className={error ? "field-error" : "muted"}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
