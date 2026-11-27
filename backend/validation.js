export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 16 ||
      !/[A-Z]/.test(password) || !/[^A-Za-z0-9\s]/.test(password)) {
    return 'Password must be 8–16 characters with an uppercase letter and a special character.';
  }
  return '';
}

export function validateDetails({ name, email, address }) {
  if (typeof name !== 'string' || name.trim().length < 20 || name.trim().length > 60) {
    return 'Name must be 20–60 characters.';
  }
  if (typeof email !== 'string' || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Enter a valid email address.';
  }
  if (typeof address !== 'string' || !address.trim() || address.trim().length > 400) {
    return 'Address is required and must be at most 400 characters.';
  }
  return '';
}
