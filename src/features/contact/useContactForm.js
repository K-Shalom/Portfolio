import { useState } from "react";
import { apiRequest } from "../../services/api";
export function useContactForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [state, setState] = useState({
    pending: false,
    error: "",
    sent: false,
  });
  const change = (event) => {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setState((previous) => ({ ...previous, error: "", sent: false }));
  };
  const submit = async (event) => {
    event.preventDefault();
    if (state.pending) return;
    setState({ pending: true, error: "", sent: false });
    try {
      await apiRequest("/api/send-email", { method: "POST", body: values });
      setValues({ name: "", email: "", subject: "", message: "" });
      setState({ pending: false, error: "", sent: true });
    } catch (error) {
      setState({
        pending: false,
        error:
          error.message || "Your message could not be sent. Please try again.",
        sent: false,
      });
    }
  };
  return { values, state, change, submit };
}
