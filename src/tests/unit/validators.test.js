import { describe, it, expect } from 'vitest';
import {
    isValidEmail,
    getPasswordRules,
    validateLoginForm,
    validateRegisterForm
} from '../../utils/validators';

describe('Form validators', () => {
    it('isValidEmail validates standard email addresses', () => {
        expect(isValidEmail('alex@moviematrix.io')).toBe(true);
        expect(isValidEmail('bad-email')).toBe(false);
        expect(isValidEmail('user@domain')).toBe(false);
    });

    it('getPasswordRules enforces length >= 8, uppercase, and special character', () => {
        expect(getPasswordRules('weak')).toEqual({
            hasLength: false,
            hasUppercase: false,
            hasSpecial: false,
            isValid: false
        });
        expect(getPasswordRules('StrongPass1!')).toEqual({
            hasLength: true,
            hasUppercase: true,
            hasSpecial: true,
            isValid: true
        });
    });

    it('validateLoginForm returns field errors for invalid input and passes for valid credentials', () => {
        const invalid = validateLoginForm({ email: 'not-an-email', password: '123' });
        expect(invalid.isValid).toBe(false);
        expect(invalid.errors.email).toMatch(/valid email/i);
        expect(invalid.errors.password).toMatch(/at least 6 characters/i);

        const valid = validateLoginForm({ email: 'user@example.com', password: 'secret12' });
        expect(valid.isValid).toBe(true);
        expect(valid.errors).toEqual({ email: '', password: '' });
    });

    it('validateRegisterForm checks name, email, password strength, and confirm password match', () => {
        const mismatch = validateRegisterForm({
            name: 'Alex Morgan',
            email: 'alex@example.com',
            password: 'Password1!',
            confirmPassword: 'Password2!'
        });
        expect(mismatch.isValid).toBe(false);
        expect(mismatch.errors.confirmPassword).toMatch(/do not match/i);

        const valid = validateRegisterForm({
            name: 'Alex Morgan',
            email: 'alex@example.com',
            password: 'Password1!',
            confirmPassword: 'Password1!'
        });
        expect(valid.isValid).toBe(true);
    });
});
