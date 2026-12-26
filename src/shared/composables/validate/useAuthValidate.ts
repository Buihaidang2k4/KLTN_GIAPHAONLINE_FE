import { toValue, type MaybeRefOrGetter } from "vue"
import { t } from '@/shared/i18n'

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: MaybeRefOrGetter<string>): string | null {
    const value = toValue(email).trim()

    if (!value) return t('authValidate.pleaseEnterYourEmail')
    if (!emailPattern.test(value)) return t('authValidate.emailFormatIsInvalid')

    return null
}

export function validateOtp(otp: MaybeRefOrGetter<string>, length = 7): string | null {
    const value = toValue(otp).trim()

    if (value.length !== length) {
        return t('authValidate.pleaseEnterTheFullValue', { value: length })
    }

    return null
}

