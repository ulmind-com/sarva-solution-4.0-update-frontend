import api from '@/lib/api';

/**
 * Registration OTP toggle
 * ---------------------------------------------------------------------------
 * The admin flips this from Site Settings → Security. The registration form
 * reads the public endpoint on mount so the change takes effect without a
 * rebuild or redeploy.
 *
 * The backend enforces the same flag, so the UI gating here is convenience,
 * not security.
 */

export interface PublicAuthConfig {
    registrationOtpRequired: boolean;
}

export interface AdminAuthSettings {
    registrationOtpRequired: boolean;
    /** True when OTP_VERIFICATION_REQUIRED=false in the server environment. */
    envForcesOtpOff: boolean;
    /** What the server actually enforces once the env override is applied. */
    effectiveOtpRequired: boolean;
    updatedByName: string;
    updatedAt: string | null;
}

/** Public — no auth. Used by the registration form. */
export const getPublicAuthConfig = async (): Promise<PublicAuthConfig> => {
    const res = await api.get('/api/v1/auth-config');
    return res.data?.data as PublicAuthConfig;
};

/** Admin — current setting plus whether the environment overrides it. */
export const getAuthSettings = async (): Promise<AdminAuthSettings> => {
    const res = await api.get('/api/v1/admin/auth-settings');
    return res.data?.data as AdminAuthSettings;
};

/** Admin — turn the registration OTP requirement on or off. */
export const updateAuthSettings = async (
    registrationOtpRequired: boolean
): Promise<AdminAuthSettings> => {
    const res = await api.patch('/api/v1/admin/auth-settings', { registrationOtpRequired });
    return res.data?.data as AdminAuthSettings;
};
