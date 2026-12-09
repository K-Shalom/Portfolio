import { useId } from "react";
export default function FormField({
  label,
  multiline = false,
  help,
  type = "text",
  ...props
}) {
  const id = useId();
  const inputProps = {
    ...props,
    id,
    "aria-describedby": help ? `${id}-help` : undefined,
  };
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea {...inputProps} />
      ) : (
        <input type={type} {...inputProps} />
      )}
      {help && <small id={`${id}-help`}>{help}</small>}
    </div>
  );
}
