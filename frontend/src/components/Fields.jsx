export function Field({ label, ...props }) {
  return <label>{label}<input className="mt-1" required {...props} /></label>;
}

export function DetailsFields() {
  return <>
    <Field label="Name (20–60 characters)" name="name" minLength={20} maxLength={60} />
    <Field label="Email" name="email" type="email" maxLength={255} />
    <label>Address<textarea className="mt-1" name="address" required maxLength={400} rows={2} /></label>
  </>;
}

export function PasswordField({ name = 'password', label = 'Password' }) {
  return <div>
    <Field label={label} name={name} type="password" minLength={8} maxLength={16}
      pattern="(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,16}" autoComplete="new-password" />
    <p className="mt-1 text-sm text-gray-600">8–16 characters, including an uppercase letter and a special character.</p>
  </div>;
}
