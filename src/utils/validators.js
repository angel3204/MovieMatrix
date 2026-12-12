export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_LOGIN_PASSWORD_LENGTH = 6;
export const MIN_REGISTER_PASSWORD_LENGTH = 8;

/**
 * Validate standard email address format
 */
export function isValidEmail(email) {
    if (typeof email !== 'string') return false;
    return EMAIL_REGEX.test(email.trim());
}

/**
 * Evaluate password strength rules for account registration
 */
export function getPasswordRules(password = '') {
    const value = typeof password === 'string' ? password : '';
    const hasLength = value.length >= MIN_REGISTER_PASSWORD_LENGTH;
    const hasUppercase = /[A-Z]/.test(value);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>_+\-=]/.test(value);

    return {
        hasLength,
        hasUppercase,
        hasSpecial,
        isValid: hasLength && hasUppercase && hasSpecial
    };
}

/**
 * Validate login form fields and return field-level inline errors
 */
export function validateLoginForm({ email = '', password = '' } = {}) {
    const errors = { email: '', password: '' };
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanEmail) {
        errors.email = 'Email address is required.';
    } else if (!isValidEmail(cleanEmail)) {
        errors.email = 'Please enter a valid email address (e.g. name@example.com).';
    }

    if (!cleanPassword) {
        errors.password = 'Password is required.';
    } else if (cleanPassword.length < MIN_LOGIN_PASSWORD_LENGTH) {
        errors.password = `Password must be at least ${MIN_LOGIN_PASSWORD_LENGTH} characters.`;
    }

    return {
        isValid: !errors.email && !errors.password,
        errors
    };
}

/**
 * Validate registration form fields and return field-level inline errors
 */
export function validateRegisterForm({
    name = '',
    email = '',
    password = '',
    confirmPassword = ''
} = {}) {
    const errors = {
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    };

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const rawPassword = typeof password === 'string' ? password : '';
    const rawConfirm = typeof confirmPassword === 'string' ? confirmPassword : '';

    if (!cleanName) {
        errors.name = 'Please enter your full name.';
    } else if (cleanName.length < 2) {
        errors.name = 'Full name must be at least 2 characters.';
    }

    if (!cleanEmail) {
        errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(cleanEmail)) {
        errors.email = 'Please enter a valid email address (e.g. name@example.com).';
    }

    const rules = getPasswordRules(rawPassword);
    if (!rawPassword) {
        errors.password = 'Please create a password.';
    } else if (!rules.isValid) {
        errors.password = 'Password must be at least 8 characters, contain 1 capital letter, and 1 special character.';
    }

    if (!rawConfirm) {
        errors.confirmPassword = 'Please confirm your password.';
    } else if (rawPassword !== rawConfirm) {
        errors.confirmPassword = 'Passwords do not match.';
    }

    return {
        isValid: !errors.name && !errors.email && !errors.password && !errors.confirmPassword,
        errors
    };
}
