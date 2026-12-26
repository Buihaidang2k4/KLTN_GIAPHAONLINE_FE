
import { t } from '@/shared/i18n'
export const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/


export function validatePassword(password: string) {
    if (!password) {
        return t('resetPasswordValidate.pleaseEnterANewPassword')
    }

    if (password.length < 8) {
        return t('resetPasswordValidate.passwordMustBeAtLeast')
    }

    if (!passwordRegex.test(password)) {
        return t('resetPasswordValidate.passwordMustIncludeUppercaseLowercase')
    }

    return ''
}

export function validateConfirmPassword(
    password: string,
    confirmPassword: string
) {
    if (!confirmPassword) {
        return t('resetPasswordValidate.pleaseConfirmYourNewPassword')
    }

    if (confirmPassword !== password) {
        return t('resetPasswordValidate.passwordsDoNotMatch')
    }

    return ''
}