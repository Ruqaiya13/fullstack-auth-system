export interface SignUpInput {
  name: string;
  username: string;
  email: string;
  phone: string;
  birthday: string; // YYYY-MM-DD
  password: string;
  matchPassword: string;
}

export type SignUpErrors = Partial<Record<keyof SignUpInput, string>>;

export function validateSignUp(data: SignUpInput): {
  isValid: boolean;
  errors: SignUpErrors;
} {
  const errors: SignUpErrors = {};

  const name = data.name.trim();
  const username = data.username.trim();
  const email = data.email.trim().toLowerCase();
  const phone = data.phone.trim();
  const birthday = data.birthday.trim();

  // 1. Name
  if (!name) {
    errors.name = "Full name is required.";
  } else if (name.length < 2 || name.length > 50) {
    errors.name = "Full name must be between 2 and 50 characters.";
  } else if (!/^[A-Za-z\u0600-\u06FF\s]+$/.test(name)) {
    errors.name = "Full name can only contain letters and spaces.";
  }

  // 2. Username
  if (!username) {
    errors.username = "Username is required.";
  } else if (username.length < 3 || username.length > 20) {
    errors.username = "Username must be between 3 and 20 characters.";
  } else if (!/^[A-Za-z0-9_]+$/.test(username)) {
    errors.username =
      "Username can only contain letters, numbers, and underscores (_).";
  }

  // 3. Email
  if (!email) {
    errors.email = "Email is required.";
  } else if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Please enter a valid email address.";
  }

  // 4. Phone
  const normalizedPhone = phone.replace(/[\s-]/g, "");
  const digitsOnly = normalizedPhone.startsWith("+")
    ? normalizedPhone.slice(1)
    : normalizedPhone;

  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (!/^\+?[0-9]+$/.test(normalizedPhone)) {
    errors.phone =
      "Phone number can only contain digits and an optional leading +.";
  } else if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    errors.phone = "Phone number must be between 8 and 15 digits.";
  }

  // 5. Birthday
  if (!birthday) {
    errors.birthday = "Birthday is required.";
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
    errors.birthday = "Birthday must be in YYYY-MM-DD format.";
  } else {
    const [yearStr, monthStr, dayStr] = birthday.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    const day = Number(dayStr);
    const birthDate = new Date(Date.UTC(year, month - 1, day));

    const isRealDate =
      birthDate.getUTCFullYear() === year &&
      birthDate.getUTCMonth() === month - 1 &&
      birthDate.getUTCDate() === day;

    const today = new Date();
    const todayUtc = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );

    if (!isRealDate) {
      errors.birthday = "Please enter a valid calendar date.";
    } else if (birthDate > todayUtc) {
      errors.birthday = "Birthday cannot be in the future.";
    } else {
      let age = todayUtc.getUTCFullYear() - year;
      const hasHadBirthdayThisYear =
        todayUtc.getUTCMonth() > month - 1 ||
        (todayUtc.getUTCMonth() === month - 1 && todayUtc.getUTCDate() >= day);
      if (!hasHadBirthdayThisYear) {
        age--;
      }
      if (age < 13) {
        errors.birthday = "You must be at least 13 years old to sign up.";
      }
    }
  }

  // 6. Password
  if (!data.password) {
    errors.password = "Password is required.";
  } else if (data.password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  } else if (!/[A-Z]/.test(data.password)) {
    errors.password = "Password must include at least one uppercase letter.";
  } else if (!/[a-z]/.test(data.password)) {
    errors.password = "Password must include at least one lowercase letter.";
  } else if (!/[0-9]/.test(data.password)) {
    errors.password = "Password must include at least one number.";
  } else if (!/[^A-Za-z0-9]/.test(data.password)) {
    errors.password = "Password must include at least one special character.";
  }

  // 7. Match Password
  if (!data.matchPassword) {
    errors.matchPassword = "Please confirm your password.";
  } else if (data.password !== data.matchPassword) {
    errors.matchPassword = "Passwords do not match.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
