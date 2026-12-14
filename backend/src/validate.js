const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function nameError(name) {
  if (!name || name.length < 20 || name.length > 60) return 'Name must be 20 to 60 characters';
}

function emailError(email) {
  if (!email || !emailPattern.test(email)) return 'Enter a valid email';
}

function addressError(address) {
  if (!address) return 'Address is required';
  if (address.length > 400) return 'Address can be at most 400 characters';
}

function passwordError(password) {
  if (!password || password.length < 8 || password.length > 16) return 'Password must be 8 to 16 characters';
  if (!/[A-Z]/.test(password)) return 'Password needs an uppercase letter';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password needs a special character';
}

function userErrors({ name, email, password, address }) {
  return [nameError(name), emailError(email), passwordError(password), addressError(address)].filter(Boolean);
}

module.exports = { nameError, emailError, addressError, passwordError, userErrors };
