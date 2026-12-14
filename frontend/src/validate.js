export function validateUser({ name, email, password, address }, needPassword = true) {
  const errors = [];
  if (!name || name.length < 20 || name.length > 60) errors.push('Name must be 20 to 60 characters');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Enter a valid email');
  if (!address) errors.push('Address is required');
  else if (address.length > 400) errors.push('Address can be at most 400 characters');
  if (needPassword) {
    const passwordMessage = validatePassword(password);
    if (passwordMessage) errors.push(passwordMessage);
  }
  return errors;
}

export function validatePassword(password) {
  if (!password || password.length < 8 || password.length > 16) return 'Password must be 8 to 16 characters';
  if (!/[A-Z]/.test(password)) return 'Password needs an uppercase letter';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password needs a special character';
  return '';
}
