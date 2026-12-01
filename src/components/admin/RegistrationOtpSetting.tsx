import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ShieldCheck, ShieldOff, AlertTriangle, Loader2, MessageSquare } from 'lucide-react';
import {
    getAuthSettings,
    updateAuthSettings,
    type AdminAuthSettings,
} from '@/services/authConfigService';

/**
 * Registration OTP on/off.
 *
 * Turning it off lets a new member register without an SMS code — useful while
 * testing, or if the SMS provider is down. The backend reads the same setting,
 * so switching it here is enough; no redeploy is needed.
 */
const RegistrationOtpSetting = () => {
    const [settings, setSettings] = useState<AdminAuthSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let cancelled = false;
        getAuthSettings()
            .then((data) => { if (!cancelled) setSettings(data); })
            .catch((err) => {
                if (!cancelled) toast.error(err?.response?.data?.message || 'Could not load the OTP setting.');
            })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, []);

    const handleToggle = async (next: boolean) => {
        if (!settings || saving) return;
        // Show the new position straight away, roll back if the save fails.
        const previous = settings;
        setSettings({ ...settings, registrationOtpRequired: next });
        setSaving(true);
        try {
            const updated = await updateAuthSettings(next);
            setSettings(updated);
            toast.success(
                next
                    ? 'OTP is now required to register.'
                    : 'OTP is now off — members can register without an SMS code.'
            );
        } catch (err: any) {
            setSettings(previous);
            toast.error(err?.response?.data?.message || 'Could not save the setting.');
        } finally {
            setSaving(false);
        }
    };

    const on = settings?.registrationOtpRequired === true;
    const effective = settings?.effectiveOtpRequired === true;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    Registration OTP
                </CardTitle>
                <CardDescription>
                    Choose whether a new member must verify their mobile number with an SMS
                    code before their account is created. Takes effect immediately — the
                    website and the app both read this setting.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {loading ? (
                    <Skeleton className="h-24 w-full rounded-xl" />
                ) : !settings ? (
                    <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        The setting could not be loaded. Please reload the page.
                    </div>
                ) : (
                    <>
                        <div className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <div className={`mt-0.5 rounded-lg p-2 ${on ? 'bg-green-500/10' : 'bg-amber-500/10'}`}>
                                    {on
                                        ? <ShieldCheck className="h-5 w-5 text-green-600" />
                                        : <ShieldOff className="h-5 w-5 text-amber-600" />}
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="otp-toggle" className="text-base font-semibold">
                                        Require OTP on registration
                                    </Label>
                                    <p className="max-w-md text-sm text-muted-foreground">
                                        {on
                                            ? 'A code is sent by SMS and must be entered before the account is created.'
                                            : 'No code is sent. Anyone with a sponsor ID can register straight away.'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3 self-start sm:self-center">
                                {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                                <Badge variant={on ? 'default' : 'secondary'} className="uppercase">
                                    {on ? 'On' : 'Off'}
                                </Badge>
                                <Switch
                                    id="otp-toggle"
                                    checked={on}
                                    disabled={saving}
                                    onCheckedChange={handleToggle}
                                />
                            </div>
                        </div>

                        {/* The server environment can force OTP off, which beats this switch. */}
                        {settings.envForcesOtpOff && (
                            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-500">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>
                                    The server is started with <code>OTP_VERIFICATION_REQUIRED=false</code>,
                                    which forces OTP off regardless of this switch. Remove that variable
                                    from the server environment for the switch to take effect.
                                </span>
                            </div>
                        )}

                        {!on && !settings.envForcesOtpOff && (
                            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-500">
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>
                                    While this is off, mobile numbers are not verified at sign-up. Turn it
                                    back on once testing is done.
                                </span>
                            </div>
                        )}

                        <p className="text-xs text-muted-foreground">
                            Currently enforced by the server: <b>{effective ? 'OTP required' : 'OTP not required'}</b>
                            {settings.updatedByName && <> · last changed by {settings.updatedByName}</>}
                            {settings.updatedAt && <> on {new Date(settings.updatedAt).toLocaleString('en-IN')}</>}
                        </p>
                    </>
                )}
            </CardContent>
        </Card>
    );
};

export default RegistrationOtpSetting;
